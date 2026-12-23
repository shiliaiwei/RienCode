import { cookies } from "next/headers";
import { eq, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { credentials, users } from "@/lib/db/schema";
import { sessionCookie } from "@/lib/auth-session";
import {
  attemptBucket,
  changePasswordQuery,
  encodePassword,
  matchesPassword,
} from "@/lib/password";
import { reserve } from "@/lib/login-limit";
import { charge } from "@/lib/settings";
import { assertSameOrigin, readJsonBody } from "@/lib/security";

export async function POST(req: Request) {
  try { return await handlePOST(req); }
  catch { return Response.json({ saved: false, message: "Service temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } }); }
}
async function handlePOST(req: Request) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  const uid = (await auth())?.user?.id;
  const token = (await cookies()).get(sessionCookie.name)?.value;
  const fail = (status: number, message: string) =>
    Response.json({ message }, { status });
  if (!uid || !token) return fail(401, "Sign in again.");
  if (!db) return fail(503, "Try again later.");
  const body = await readJsonBody(req, 2048);
  if (!body || Object.keys(body).some(key => !["owner","revision","password","current","confirm"].includes(key))) return fail(400, "Invalid password request.");
  const value = body?.password,
    current = body?.current;
  if (
    typeof value !== "string" ||
    Array.from(value).length < 15 ||
    value.length > 128 ||
    !value.trim() ||
    value !== body?.confirm
  )
    return fail(400, "Use 15–128 characters and match both passwords.");
  const [account] = await db
    .select({
      digest: credentials.digest,
      email: users.email,
      verified: users.emailVerified,
      usage: users.settingsUsage,
      revision: users.settingsRevision,
    })
    .from(users)
    .leftJoin(credentials, eq(users.id, credentials.userId))
    .where(eq(users.id, uid));
  if (!account?.email || !account.verified)
    return fail(403, "Verify your email with your sign-in provider.");
  if (body.owner !== uid || account.revision !== body.revision)
    return fail(409, "Reopen Settings to refresh your account.");
  const usage = charge(account.usage, "password", Date.now());
  if (!usage) return fail(429, "Password change limit reached.");
  if (!process.env.AUTH_SECRET) return fail(503, "Try again later.");
  if ((await reserve(db, "change:" + uid, 8)).retry)
    return fail(429, "Try again in 15 minutes.");
  if (account.digest) {
    if (
      typeof current !== "string" ||
      current.length > 128 ||
      !(await matchesPassword(current, account.digest))
    )
      return fail(400, "Check your current password.");
    if (value === current) return fail(400, "Choose a different password.");
  }
  const digest = await encodePassword(value);
  const bucket = attemptBucket("login:" + account.email.trim().toLowerCase());
  // A separate statement in the same transaction sees any sessions committed
  // while the credential update was waiting for its row lock.
  const [changed] = await db.batch([
    db.execute(
      changePasswordQuery(
        uid,
        account.revision,
        usage,
        digest,
        token,
        !account.digest,
      ),
    ),
    db.execute(sql`DELETE FROM "session" WHERE "userId"=${uid} AND "sessionToken"<>${token}
 AND EXISTS (SELECT 1 FROM password_credential WHERE "userId"=${uid} AND digest=${digest})`),
    // Old failures must not block the new password. The digest check
    // keeps stale or rejected changes from clearing an account limit.
    db.execute(sql`DELETE FROM login_limit WHERE bucket=${bucket}
 AND EXISTS (SELECT 1 FROM password_credential WHERE "userId"=${uid} AND digest=${digest})`),
  ]);
  if (!changed.rows.length)
    return fail(409, "Sign in again with your provider and retry.");
  return Response.json({ saved: true, usage, revision: account.revision + 1 });
}
