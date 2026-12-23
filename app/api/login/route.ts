import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { credentials, users } from "@/lib/db/schema";
import { sessionCookie, maxAge } from "@/lib/auth-session";
import {
  clearLoginFailures,
  loginBlocked,
  loginQuery,
  matchesPassword,
  recordLoginFailure,
} from "@/lib/password";
import { assertSameOrigin, readJsonBody } from "@/lib/security";

export async function POST(req: Request) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  const fail = (status: number) => NextResponse.json({ ok: false }, { status });
  if (!db || !process.env.AUTH_SECRET) return fail(503);
  const database = db;
  if ((await auth())?.user?.id) return fail(409);
  const body = await readJsonBody(req, 2048);
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = body?.password;
  if (
    !/^\S+@\S+\.\S+$/.test(email) ||
    email.length > 254 ||
    email.includes("\0") ||
    typeof password !== "string" ||
    !password ||
    password.length > 128
  )
    return fail(401);
  const ip = req.headers.get("x-real-ip") || "local";
  const buckets = ["ip:" + ip, "login:" + email];
  if (
    (await loginBlocked(database, buckets[0], 40)) ||
    (await loginBlocked(database, buckets[1], 8))
  )
    return fail(429);
  const reject = async () => {
    for (const bucket of buckets) await recordLoginFailure(database, bucket);
    return fail(401);
  };
  // A credential row only exists after a fresh verified provider sign-in
  // set the password in Settings, so it is the proof. Requiring
  // emailVerified again here made correct passwords fail whenever that
  // timestamp was never refreshed for the account.
  const [account] = await db
    .select({ id: users.id, digest: credentials.digest })
    .from(users)
    .innerJoin(credentials, eq(credentials.userId, users.id))
    .where(sql`lower(${users.email})=${email}`)
    .limit(1);
  if (!(await matchesPassword(password, account?.digest)) || !account)
    return reject();
  const token = randomBytes(32).toString("hex");
  const result = await db.execute(
    loginQuery(account.id, account.digest, token),
  );
  if (!result.rows.length) return reject();
  await clearLoginFailures(database, buckets);
  const response = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
  response.cookies.set(sessionCookie.name, token, {
    ...sessionCookie.options,
    maxAge,
  });
  return response;
}
