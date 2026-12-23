import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { auth, signIn } from "@/auth";
import { db } from "@/lib/db";
import { credentials, users } from "@/lib/db/schema";
import { sessionCookie, maxAge } from "@/lib/auth-session";
import { clearQuery, loginQuery, matchesPassword } from "@/lib/password";
import { assertSameOrigin, readJsonBody } from "@/lib/security";
import { loginInput, policyVersion } from "@/lib/login-policy";
import { loginDestination } from "@/lib/login-destination";
import { clientKey, refundQuery, reserve } from "@/lib/login-limit";

const headers = { "Cache-Control": "private, no-store" };
function fail(status: number, retry?: number) {
  const response = NextResponse.json({ ok: false }, { status, headers });
  if (retry) response.headers.set("Retry-After", String(retry));
  return response;
}

export async function POST(req: Request) {
  try {
    return await login(req);
  } catch {
    // Database errors may include query arguments. Do not log them here.
    return fail(503);
  }
}

async function login(req: Request) {
  const origin = req.headers.get("origin");
  if (
    !origin ||
    assertSameOrigin(req) ||
    (process.env.VERCEL === "1" && !origin.startsWith("https://")) ||
    (req.headers.has("sec-fetch-site") &&
      req.headers.get("sec-fetch-site") !== "same-origin")
  )
    return fail(403);
  if (!db || !process.env.AUTH_SECRET) return fail(503);
  const ip = clientKey(req);
  const traffic = await reserve(db, "requests:" + ip, 120);
  if (traffic.retry) return fail(429, traffic.retry);
  const body = await readJsonBody(req, 2048);
  if (body && body.accepted !== policyVersion) return fail(403);
  const input = loginInput(body);
  if (!input) return fail(400);
  if ((await auth())?.user?.id) return fail(409);
  if (input.provider !== "password") {
    const start = await reserve(db, "oauth:" + ip, 40);
    if (start.retry) return fail(429, start.retry);
    const { target } = loginDestination(input.target);
    const url = new URL(
      await signIn(input.provider, { redirect: false, redirectTo: target }),
    );
    const expected =
      input.provider === "google"
        ? "https://accounts.google.com"
        : "https://github.com";
    if (url.origin !== expected) return fail(503);
    return NextResponse.json({ url: url.href }, { headers });
  }

  // Reserve the slots before scrypt so concurrent requests cannot all pass
  // the same check. Successful logins return their network slot without
  // erasing other learners' failures on the same school network.
  const { email, password } = input;
  const network = await reserve(db, "ip:" + ip, 40);
  if (network.retry) return fail(429, network.retry);
  const address = await reserve(db, "login:" + email, 8);
  if (address.retry) {
    await db.execute(refundQuery(network));
    return fail(429, address.retry);
  }
  // Password creation already verified the provider address. Never pick
  // an arbitrary credential if two addresses differ only in casing.
  const rows = await db
    .select({ id: users.id, digest: credentials.digest })
    .from(users)
    .innerJoin(credentials, eq(credentials.userId, users.id))
    .where(sql`lower(${users.email})=${email}`)
    .limit(2);
  const account = rows.length === 1 ? rows[0] : null;
  if (!(await matchesPassword(password, account?.digest)) || !account)
    return fail(401);
  const token = randomBytes(32).toString("hex");
  const result = await db.execute(
    loginQuery(account.id, account.digest, token),
  );
  if (!result.rows.length) return fail(401);
  await db.batch([
    db.execute(clearQuery(address.bucket)),
    db.execute(refundQuery(network)),
  ]);
  const response = NextResponse.json({ ok: true }, { headers });
  response.cookies.set(sessionCookie.name, token, {
    ...sessionCookie.options,
    maxAge,
  });
  return response;
}
