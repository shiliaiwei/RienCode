import { NextResponse } from "next/server";
import { eq, and, sql, desc, getTableColumns } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { progress, activity, users } from "@/lib/db/schema";
import { assertSameOrigin, readJsonBody } from "@/lib/security";
import { readDashboard } from "@/lib/dashboard";
import { grade, known } from "@/lib/assess";
import { draftWriteQuery, draftLogQuery, missionAwardQuery } from "@/lib/draft-write";
import { timeCreditQuery } from "@/lib/time-credit";
import { gradeQuiz } from "@/lib/quiz";
import { streakQuery } from "@/lib/daily";
import { limitRequest } from "@/lib/request-limit";
import { activities, pageNames } from "@/lib/activity";

const invalid = () => NextResponse.json({ saved: false }, { status: 400 });
const unauthorized = () => NextResponse.json({ saved: false }, { status: 401 });
export async function GET(req: Request) {
  try { const response = await handleGET(req); response.headers.set("Cache-Control", "private, no-store"); return response; }
  catch { return Response.json({ saved: false, message: "Service temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } }); }
}
async function handleGET(req: Request) {
  const uid = (await auth())?.user?.id;
  if (!uid) return unauthorized();
  if (!db) return NextResponse.json({ saved: false, progress: [] }, { status: 503 });
  const limited = await limitRequest(db, uid, "progress-read", 360);
  if (limited) return limited;
  const params = new URL(req.url).searchParams,
    lesson = params.get("lesson");
  const headers = { "Cache-Control": "private, no-store" };
  if (lesson) {
    if (!known.has(lesson)) return invalid();
    const rows = await db
      .select()
      .from(progress)
      .where(and(eq(progress.userId, uid), eq(progress.lessonId, lesson)));
    return NextResponse.json(
      { saved: true, owner: uid, progress: rows.map(({ draftWriteId, ...row }) => row) },
      { headers },
    );
  }
  if (params.has("history")) {
    const dashboard = await readDashboard(db, uid);
    if (!dashboard) return unauthorized();
    return NextResponse.json({ saved: true, ...dashboard }, { headers });
  }
  const { files, savedCode, claimedAt, draftWriteId, ...summary } = getTableColumns(progress);
  const rows = await db
    .select(summary)
    .from(progress)
    .where(eq(progress.userId, uid))
    .orderBy(desc(progress.updatedAt));
  const [me] = await db
    .select({ xp: users.xp, level: users.level, streak: streakQuery(uid) })
    .from(users)
    .where(eq(users.id, uid))
    .limit(1);
  return NextResponse.json(
    {
      saved: true,
      user: me || null,
      progress: rows,
    },
    { headers },
  );
}

export async function POST(req: Request) {
  try { const response = await handlePOST(req); response.headers.set("Cache-Control", "private, no-store"); return response; }
  catch { return Response.json({ saved: false, message: "Service temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } }); }
}
async function handlePOST(req: Request) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  const uid = (await auth())?.user?.id;
  if (!uid) return unauthorized();
  if (!db) return NextResponse.json({ saved: false }, { status: 503 });
  const limited = await limitRequest(db, uid, "progress-write", 1400);
  if (limited) return limited;
  const body = await readJsonBody(req, 275000);
  if (!body || body.owner !== uid || typeof body.action !== "string" ||
      (body.lessonId !== undefined && typeof body.lessonId !== "string")) return invalid();
  const id = typeof body.lessonId === "string" ? body.lessonId : "";
  const action = body.action, lesson = known.get(id);
  const fields = action === "quiz" ? ["page","answers"] :
    action === "visit" ? ["page"] :
    action === "time" ? (body.mode === "site" ? ["visitId","mode","seconds"] : ["lessonId","mode","seconds"]) :
    ["draft","auto","check"].includes(action) ? ["lessonId","files","draftRevision"] : ["lessonId"];
  if (Object.keys(body).some(key => !["owner","action",...fields].includes(key))) return invalid();
  if (action === "quiz") {
    const score = gradeQuiz(body.answers);
    if (body.page !== "/quiz" || score === null ||
        Object.keys(body).some(key => !["page", "action", "owner", "answers"].includes(key))) return invalid();
    await db.insert(activity).values({ userId: uid, target: "/quiz", action });
    return NextResponse.json({ saved: true, score });
  }
  if (action === "visit") {
    const page = body.page;
    if (
      typeof page !== "string" ||
      !Object.hasOwn(pageNames, page)
    )
      return invalid();
    const [visit] = await db
      .insert(activity)
      .values({ userId: uid, target: page, action })
      .returning({ id: activity.id });
    return NextResponse.json({ saved: true, visitId: visit.id });
  }
  if (action === "time" && body.mode === "site") {
    const { visitId, seconds } = body;
    if (
      typeof visitId !== "string" ||
      visitId.length > 50 ||
      typeof seconds !== "number" ||
      !Number.isInteger(seconds) ||
      seconds < 1 ||
      seconds > 30
    )
      return invalid();
    const rows = await db.execute(timeCreditQuery(uid, visitId, "site", seconds));
    return NextResponse.json({ saved: !!rows.rows.length });
  }
  if (!lesson) return invalid();
  if (action === "time") {
    const { seconds, mode } = body;
    if (
      typeof seconds !== "number" ||
      !Number.isInteger(seconds) ||
      seconds < 1 ||
      seconds > 30 ||
      (mode !== "read" && mode !== "practice")
    )
      return invalid();
    const saved = await db.execute(timeCreditQuery(uid, id, mode, seconds));
    return NextResponse.json({ saved: !!saved.rows.length });
  }
  if (
    !Object.hasOwn(activities, action) ||
    ["claim", "first", "finish", "daily", "hint"].includes(action)
  )
    return invalid();
  const checking = action === "check" || action === "auto";
  const saving = checking || action === "draft";
  let files: typeof progress.$inferInsert.files;
  if (saving) {
    const f = body.files as Record<string, unknown>;
    if (
      !f || typeof f !== "object" || Array.isArray(f) || Object.keys(f).length !== 3 ||
      !["html", "css", "javascript"].every(
        (k) =>
          typeof f[k] === "string" &&
          f[k].length <= 15000 &&
          !f[k].includes("\0"),
      )
    )
      return invalid();
    files = {
      html: String(f.html),
      css: String(f.css),
      javascript: String(f.javascript),
    };
  }
  const code = files?.[lesson.track.key];
  if (
    saving &&
    (typeof code !== "string" || code.length > 15000 || code.includes("\0"))
  )
    return invalid();
  const savedCode = saving ? String(code) : null;
  const revision = body.draftRevision;
  if (saving && (typeof revision !== "number" || !Number.isSafeInteger(revision) || revision < 0 || revision >= 2147483647))
    return invalid();
  const writeId = crypto.randomUUID();
  const conflict = () => NextResponse.json({ saved: false, conflict: true, message: "A newer draft exists. Choose which version to keep." }, { status: 409 });
  const reached = checking ? grade(id, savedCode!) : 0;
  const views = Number(action === "view"),
    attempts = Number(checking),
    runs = Number(action === "run");
  const startedAt = action === "view" ? null : new Date();
  const write = db
    .insert(progress)
    .values({
      userId: uid,
      lessonId: id,
      views,
      attempts,
      runs,
      savedCode,
      files,
      startedAt,
      timedAt: sql`now()`,
      draftAt: saving ? sql`now()` : null,
    })
    .onConflictDoUpdate({
      target: [progress.userId, progress.lessonId],
      set: {
        views: sql`${progress.views}+${views}`,
        attempts: sql`${progress.attempts}+${attempts}`,
        runs: sql`${progress.runs}+${runs}`,
        ...(startedAt
          ? { startedAt: sql`coalesce(${progress.startedAt},now())` }
          : {}),
        ...(action === "start" || action === "view"
          ? { timedAt: sql`now()` }
          : {}),
        ...(saving
          ? { savedCode, files: files ?? null, draftAt: sql`now()` }
          : {}),
        updatedAt: sql`now()`,
      },
    });
  const log = db.insert(activity).values({ userId: uid, target: id, action });
  if (!saving) {
    await db.batch([write, log]);
    return NextResponse.json({ saved: true });
  }
  const save = db.execute(draftWriteQuery(uid, id, revision as number, writeId, files ?? null, savedCode!, checking));
  const saveLog = db.execute(draftLogQuery(uid, id, writeId, action));
  if (!checking) {
    const [written] = await db.batch([save, saveLog]);
    return written.rows.length ? NextResponse.json({ saved: true, draftRevision: written.rows[0].draftRevision }) : conflict();
  }

  // The upsert locks this learner's progress row. Each checkpoint advances
  // it once, even when one edit completes both or two tabs submit together.
  const award = (step: number) => db!.execute(missionAwardQuery(uid, id, writeId, step, reached));
  const [written, , first, last, current] = await db.batch([
    save,
    saveLog,
    award(1),
    award(2),
    db.execute(
      sql`SELECT steps,attempts,"claimedAt","xpEarned","draftRevision" FROM "progress" WHERE "userId"=${uid} AND "lessonId"=${id}`,
    ),
  ]);
  if (!written.rows.length) return conflict();
  const earned = first.rows.length * 5 + last.rows.length * 10;
  return NextResponse.json({
    saved: true,
    passed: reached > 0,
    reached,
    earned,
    ...current.rows[0],
    ...(last.rows[0] ?? first.rows[0]),
  });
}
