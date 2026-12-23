import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { sql } from "drizzle-orm";
import type { db } from "./db";
import { maxAge } from "./auth-session";
import type { Usage } from "./settings";

type Database = NonNullable<typeof db>;
function derive(value: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(
      value,
      salt,
      64,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (err, result) => (err ? reject(err) : resolve(result)),
    ),
  );
}
export async function encodePassword(value: string) {
  const salt = randomBytes(16);
  return [
    "scrypt-v1",
    salt.toString("hex"),
    (await derive(value, salt)).toString("hex"),
  ].join("$");
}
export async function matchesPassword(value: string, digest?: string | null) {
  const [version, salt, key] = digest?.split("$") ?? [];
  // Do the same work for unknown addresses and provider-only accounts.
  const result = await derive(
    value,
    salt ? Buffer.from(salt, "hex") : Buffer.alloc(16),
  );
  const expected = key ? Buffer.from(key, "hex") : Buffer.alloc(64);
  return (
    expected.length === result.length &&
    timingSafeEqual(expected, result) &&
    version === "scrypt-v1"
  );
}
export function attemptQuery(bucket: string) {
  return sql`INSERT INTO login_limit (bucket,attempts,expires)
 VALUES (${bucket},1,now()+interval '15 minutes')
 ON CONFLICT(bucket) DO UPDATE SET
 attempts=CASE WHEN login_limit.expires<=now() THEN 1 ELSE login_limit.attempts+1 END,
 expires=CASE WHEN login_limit.expires<=now() THEN excluded.expires ELSE login_limit.expires END
 RETURNING attempts`;
}
export function attemptBucket(key: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return null;
  return createHmac("sha256", secret).update(key).digest("hex");
}
export async function allowed(database: Database, key: string, limit: number) {
  const bucket = attemptBucket(key);
  if (!bucket) return false;
  const result = await database.execute(attemptQuery(bucket));
  if (Math.random() < 0.02)
    await database.execute(sql`DELETE FROM login_limit WHERE expires<now()`);
  return Number(result.rows[0].attempts) <= limit;
}
// Login limits count failures only. Counting every attempt locked out
// learners who typed their provider password here a few times, then set a
// RienCode password and still could not sign in (2026-12-23).
export function blockedQuery(bucket: string) {
  return sql`SELECT attempts FROM login_limit
 WHERE bucket=${bucket} AND expires>now()`;
}
export async function loginBlocked(
  database: Database,
  key: string,
  limit: number,
) {
  const bucket = attemptBucket(key);
  if (!bucket) return true;
  const result = await database.execute(blockedQuery(bucket));
  return Number(result.rows[0]?.attempts ?? 0) >= limit;
}
export async function recordLoginFailure(database: Database, key: string) {
  const bucket = attemptBucket(key);
  if (bucket) await database.execute(attemptQuery(bucket));
}
export function clearQuery(bucket: string) {
  return sql`DELETE FROM login_limit WHERE bucket=${bucket}`;
}
export async function clearLoginFailures(
  database: Database,
  keys: string[],
) {
  for (const key of keys) {
    const bucket = attemptBucket(key);
    if (bucket) await database.execute(clearQuery(bucket));
  }
}

// Lock the credential while issuing a session. A concurrent password change
// must either revoke this session or make the old digest fail the predicate.
export function loginQuery(uid: string, digest: string, token: string) {
  return sql`INSERT INTO "session" ("userId","sessionToken",expires,"oauthAt")
 SELECT "userId",${token},now()+${maxAge} * interval '1 second',null FROM password_credential
 WHERE "userId"=${uid} AND digest=${digest} FOR UPDATE RETURNING expires`;
}
export function changePasswordQuery(
  uid: string,
  revision: number,
  usage: Usage,
  digest: string,
  token: string,
  first: boolean,
) {
  return sql`WITH changed AS (
 UPDATE "user" SET "settingsRevision"="settingsRevision"+1,"settingsUsage"=${JSON.stringify(usage)}::jsonb
 WHERE id=${uid} AND "settingsRevision"=${revision} AND "emailVerified" IS NOT NULL
 AND EXISTS (SELECT 1 FROM "session" s WHERE s."sessionToken"=${token} AND s."userId"=${uid}
 AND s.expires>now() AND (NOT ${first} OR (s."oauthAt">now()-interval '15 minutes'
 AND "emailVerified">now()-interval '15 minutes'))) RETURNING id
 ), stored AS (
 INSERT INTO password_credential ("userId",digest) SELECT id,${digest} FROM changed
 ON CONFLICT ("userId") DO UPDATE SET digest=excluded.digest RETURNING "userId"
 )
 SELECT "userId" FROM stored`;
}
