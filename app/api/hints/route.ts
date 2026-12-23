import { limitRequest } from "@/lib/request-limit";
import { and, eq, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { accounts, hintUsage } from "@/lib/db/schema";
import { assertSameOrigin, readJsonBody } from "@/lib/security";
import { known } from "@/lib/assess";
import {
  DAILY_HINTS,
  hasProPlan,
  hintFor,
  hintStatus,
  hintWindow,
} from "@/lib/hints";

const reply = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });

// Only an authenticated GitHub response for this linked account can grant Pro.
async function githubPro(uid: string) {
  const [github] = await db!
    .select({ id: accounts.providerAccountId, token: accounts.access_token })
    .from(accounts)
    .where(and(eq(accounts.userId, uid), eq(accounts.provider, "github")))
    .limit(1);
  if (!github?.token) return false;
  try {
    const response = await fetch("https://api.github.com/user", {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(4000),
      headers: {
        Authorization: "Bearer " + github.token,
        Accept: "application/vnd.github+json",
        "User-Agent": "RienCode",
      },
    });
    if (!response.ok) return null;
    const profile = await response.json();
    return profile.plan?.name ? hasProPlan(profile, github.id) : null;
  } catch {
    return null;
  }
}

export async function GET() {
  try { return await handleGET(); }
  catch { return Response.json({ saved: false, message: "Service temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } }); }
}
async function handleGET() {
  const uid = (await auth())?.user?.id;
  if (!uid) return reply({}, 401);
  if (!db) return reply({}, 503);
  const limited = await limitRequest(db, uid, "hints", 80);
  if (limited) return limited;
  const pro = await githubPro(uid);
  const { day, resetsAt } = hintWindow();
  const [usage] = await db
    .select({ used: hintUsage.used })
    .from(hintUsage)
    .where(and(eq(hintUsage.userId, uid), eq(hintUsage.day, day)));
  return reply({
    ...hintStatus(usage?.used ?? 0, pro === true, resetsAt),
    verificationFailed: pro === null,
  });
}

export async function POST(req: Request) {
  try { return await handlePOST(req); }
  catch { return Response.json({ saved: false, message: "Service temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } }); }
}
async function handlePOST(req: Request) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  const uid = (await auth())?.user?.id;
  if (!uid) return reply({}, 401);
  if (!db) return reply({}, 503);
  const limited = await limitRequest(db, uid, "hints", 80);
  if (limited) return limited;
  const body = await readJsonBody(req, 1000);
  const id = typeof body?.lessonId === "string" ? body.lessonId : "";
  const lesson = known.get(id);
  if (!lesson || body?.owner !== uid) return reply({}, 400);
  const pro = await githubPro(uid);
  const { day, resetsAt } = hintWindow();
  // The conditional UPSERT serializes requests across tabs. A rejected request
  // creates neither a lesson event nor a hint count. All three writes commit together.
  const result = await db.execute(sql`
 WITH allowed AS (
   INSERT INTO hint_usage ("userId",day,used) VALUES (${uid},${day},1)
   ON CONFLICT ("userId",day) DO UPDATE SET used=hint_usage.used+1
   WHERE ${pro === true} OR hint_usage.used<${DAILY_HINTS}
   RETURNING used
 ), tracked AS (
   INSERT INTO progress (id,"userId","lessonId",hints,"startedAt")
   SELECT ${crypto.randomUUID()},${uid},${id},1,now() FROM allowed
   ON CONFLICT ("userId","lessonId") DO UPDATE SET hints=progress.hints+1,"updatedAt"=now()
   RETURNING steps
 ), logged AS (
   INSERT INTO learning_activity (id,"userId",target,action)
   SELECT ${crypto.randomUUID()},${uid},${id},'hint' FROM allowed
 )
 SELECT used,steps FROM allowed CROSS JOIN tracked`);
  const row = result.rows[0];
  const status = {
    ...hintStatus(Number(row?.used ?? DAILY_HINTS), pro === true, resetsAt),
    verificationFailed: pro === null,
  };
  if (!row) return reply(status, 429);
  return reply({ ...status, hint: hintFor(lesson, Number(row.steps)) });
}
