import { NextResponse } from "next/server";
import { eq, and, sql, desc, getTableColumns, notInArray } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { progress, activity, users } from "@/lib/db/schema";
import { assertSameOrigin, readJsonBody } from "@/lib/security";
import { grade, known } from "@/lib/assess";
import { activities, pageNames } from "@/lib/activity";

const invalid = () => NextResponse.json({ saved: false }, { status: 400 });
const unauthorized = () => NextResponse.json({ saved: false }, { status: 401 });
export async function GET(req: Request) {
  const uid = (await auth())?.user?.id;
  if (!uid) return unauthorized();
  if (!db) return NextResponse.json({ saved: false, progress: [] });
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
      { saved: true, owner: uid, progress: rows },
      { headers },
    );
  }
  const { files, savedCode, claimedAt, ...summary } = getTableColumns(progress);
  const rows = await db
    .select(summary)
    .from(progress)
    .where(eq(progress.userId, uid))
    .orderBy(desc(progress.updatedAt));
  const recent = params.has("history")
    ? await db
        .select({
          action: activity.action,
          target: activity.target,
          seconds: activity.seconds,
          createdAt: activity.createdAt,
        })
        .from(activity)
        .where(
          and(
            eq(activity.userId, uid),
            notInArray(activity.action, ["claim", "daily"]),
          ),
        )
        .orderBy(desc(activity.createdAt))
        .limit(60)
    : [];
  const [other] = params.has("history")
    ? await db
        .select({
          seconds: sql<number>`coalesce(sum(${activity.seconds}),0)::int`,
        })
        .from(activity)
        .where(and(eq(activity.userId, uid), eq(activity.action, "visit")))
    : [];
  const [me] = await db
    .select({ xp: users.xp, level: users.level, streak: users.streak })
    .from(users)
    .where(eq(users.id, uid))
    .limit(1);
  return NextResponse.json(
    {
      saved: true,
      user: me || null,
      progress: rows,
      recent,
      siteSeconds: other?.seconds ?? 0,
    },
    { headers },
  );
}

export async function POST(req: Request) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  const uid = (await auth())?.user?.id;
  if (!uid) return unauthorized();
  const body = await readJsonBody(req, 120000);
  const id = String(body?.lessonId ?? ""),
    action = String(body?.action ?? "");
  const lesson = known.get(id);
  if (!body || body.owner !== uid) return invalid();
  if (!db) return NextResponse.json({ saved: false }, { status: 503 });
  if (action === "visit" || action === "quiz") {
    const page = body.page;
    if (
      typeof page !== "string" ||
      !Object.hasOwn(pageNames, page) ||
      (action === "quiz" && page !== "/quiz")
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
    const rows = await db
      .update(activity)
      .set({
        seconds: sql`${activity.seconds}+least(${seconds}::int,greatest(0,round(extract(epoch from (now()-${activity.timedAt})))::int))`,
        timedAt: sql`now()`,
      })
      .where(
        and(
          eq(activity.userId, uid),
          eq(activity.id, visitId),
          eq(activity.action, "visit"),
        ),
      )
      .returning({ id: activity.id });
    return NextResponse.json({ saved: !!rows.length });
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
    // Never credit more than elapsed server time between heartbeats.
    const field = mode === "read" ? "readingSeconds" : "practiceSeconds";
    const saved = await db
      .update(progress)
      .set({
        [field]: sql`${progress[field]} + least(${seconds}::int, greatest(0,round(extract(epoch from (now()-coalesce(${progress.timedAt},now()))))::int))`,
        timedAt: sql`now()`,
        updatedAt: sql`now()`,
      })
      .where(and(eq(progress.userId, uid), eq(progress.lessonId, id)))
      .returning({ id: progress.id });
    return NextResponse.json({ saved: !!saved.length });
  }
  if (
    !Object.hasOwn(activities, action) ||
    ["claim", "first", "finish", "daily", "hint"].includes(action)
  )
    return invalid();
  const checking = action === "check" || action === "auto";
  const saving = checking || action === "draft";
  let files: typeof progress.$inferInsert.files;
  if (saving && body.files !== undefined) {
    const f = body.files as Record<string, unknown>;
    if (
      !f ||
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
  const code = files?.[lesson.track.key] ?? body.savedCode;
  if (
    saving &&
    (typeof code !== "string" || code.length > 15000 || code.includes("\0"))
  )
    return invalid();
  const savedCode = saving ? String(code) : null;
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
  if (!checking) {
    await db.batch([write, log]);
    return NextResponse.json({ saved: true });
  }

  // The upsert locks this learner's progress row. Each checkpoint advances
  // it once, even when one edit completes both or two tabs submit together.
  const award = (step: number) =>
    db!.execute(sql`
 WITH earned AS (
 UPDATE "progress" SET steps=${step},completed=${step === 2},
 "completedAt"=CASE WHEN ${step === 2} THEN now() ELSE NULL END,
 score=${step * 50},"xpEarned"="xpEarned"+${step === 2 ? 10 : 5},
 "claimedAt"=CASE WHEN ${step === 2} THEN now() ELSE "claimedAt" END
 WHERE "userId"=${uid} AND "lessonId"=${id} AND steps=${step - 1} AND NOT completed AND ${reached >= step}
 RETURNING "userId"
 ), recorded AS (
 INSERT INTO learning_activity (id,"userId",target,action)
 SELECT ${crypto.randomUUID()},"userId",${id},${step === 1 ? "first" : "finish"} FROM earned
 )
 , bonus AS (
 INSERT INTO learning_activity (id,"userId",target,action)
 SELECT ${crypto.randomUUID()},"userId",${id},'claim' FROM earned WHERE ${step === 2}
 )
 UPDATE "user" SET xp=xp+${step === 2 ? 10 : 5},level=((xp+${step === 2 ? 10 : 5})/100)+1
 WHERE id IN (SELECT "userId" FROM earned) RETURNING xp,level`);
  const [, , first, last, current] = await db.batch([
    write,
    log,
    award(1),
    award(2),
    db.execute(
      sql`SELECT steps,attempts,"claimedAt","xpEarned" FROM "progress" WHERE "userId"=${uid} AND "lessonId"=${id}`,
    ),
  ]);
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
