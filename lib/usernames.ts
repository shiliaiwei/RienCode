import { randomBytes } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import type { db } from "./db";
import { users } from "./db/schema";

type Database = NonNullable<typeof db>;

// Serialize simultaneous requests for the same case-insensitive handle.
// The ownership check and all other submitted fields share the transaction.
export async function claimUsername(
  database: Database,
  uid: string,
  username: string,
  fields?: Record<string, unknown>,
) {
  const key = username.toLowerCase();
  const [, updated] = await database.batch([
    database.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${key}))`),
    database
      .update(users)
      .set({ ...fields, username })
      .where(
        and(
          eq(users.id, uid),
          fields ? undefined : sql`nullif(${users.username}, '') IS NULL`,
          sql`NOT EXISTS (
            SELECT 1 FROM "user" AS other
            WHERE lower(other.username) = ${key} AND other.id <> ${uid}
          )`,
        ),
      )
      .returning({ username: users.username }),
  ]);
  return updated[0]?.username;
}

// A new learner might open the dashboard or settings before their profile.
export async function defaultUsername(database: Database, uid: string) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const candidate = "rc" + randomBytes(3).toString("hex");
    const assigned = await claimUsername(database, uid, candidate);
    if (assigned) return assigned;
    const [otherTab] = await database
      .select({ username: users.username })
      .from(users)
      .where(eq(users.id, uid));
    if (otherTab?.username) return otherTab.username;
  }
  throw new Error("Could not assign a username");
}
