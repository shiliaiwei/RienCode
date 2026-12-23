import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { credentials, users } from "@/lib/db/schema";
import { sessionCookie, maxAge } from "@/lib/auth-session";
import { allowed, loginQuery, matchesPassword } from "@/lib/password";
import { assertSameOrigin, readJsonBody } from "@/lib/security";

export async function POST(req: Request) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  const fail = (status: number) => NextResponse.json({ ok: false }, { status });
  if (!db || !process.env.AUTH_SECRET) return fail(503);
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
  if (
    !(await allowed(db, "ip:" + ip, 40)) ||
    !(await allowed(db, "login:" + email, 8))
  )
    return fail(429);
  const rows = await db
    .select({ id: users.id, digest: credentials.digest })
    .from(users)
    .leftJoin(credentials, eq(credentials.userId, users.id))
    .where(
      sql`lower(${users.email})=${email} AND ${users.emailVerified} IS NOT NULL`,
    )
    .limit(2);
  const account = rows.length === 1 ? rows[0] : null;
  if (!(await matchesPassword(password, account?.digest)) || !account?.digest)
    return fail(401);
  const token = randomBytes(32).toString("hex");
  const result = await db.execute(
    loginQuery(account.id, account.digest, token),
  );
  if (!result.rows.length) return fail(401);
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
