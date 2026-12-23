import { isIP } from "node:net";
import { sql } from "drizzle-orm";
import type { db } from "./db";
import { attemptBucket, attemptQuery } from "./password";

type Database = NonNullable<typeof db>;

// Only trust IP headers overwritten by our deployment platform.
export function clientKey(req: Request) {
  const ip =
    process.env.VERCEL === "1"
      ? (req.headers.get("x-vercel-forwarded-for") ??
        req.headers.get("x-real-ip"))
      : null;
  return ip && isIP(ip) ? ip : "local";
}

export async function reserve(database: Database, key: string, max: number) {
  const bucket = attemptBucket(key);
  if (!bucket) throw new Error("Login limiter unavailable");
  const {
    rows: [row],
  } = await database.execute(attemptQuery(bucket));
  if (Math.random() < 0.02)
    await database.execute(sql`DELETE FROM login_limit WHERE expires<now()`);
  return {
    bucket,
    window: String(row.window_id),
    retry: Number(row.attempts) > max ? Number(row.retry) : 0,
  };
}

export function refundQuery(slot: { bucket: string; window: string }) {
  return sql`UPDATE login_limit SET attempts=greatest(0,attempts-1)
   WHERE bucket=${slot.bucket} AND expires::text=${slot.window}`;
}
