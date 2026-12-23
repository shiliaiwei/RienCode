import { sql } from "drizzle-orm";

// Share a single server clock across visits and lessons. Even if ten tabs
// report the same time, the account can earn at most real elapsed time.
export function timeCreditQuery(uid: string, id: string, mode: "site" | "read" | "practice", seconds: number,
  at = sql`clock_timestamp() AT TIME ZONE 'UTC'`) {
  // SQL identifiers are fixed server constants, never client-controlled SQL.
  const table = mode === "site" ? sql`learning_activity` : sql`progress`;
  const target = mode === "site" ? sql`id=${id} AND action='visit'` : sql`"lessonId"=${id}`;
  const field = mode === "site" ? sql`seconds` : mode === "read" ? sql`"readingSeconds"` : sql`"practiceSeconds"`;
  const update = mode === "site" ? sql`` : sql`,"updatedAt"=${at}`;
  return sql`
    WITH target AS (
      SELECT id, "timedAt" FROM ${table}
      WHERE "userId"=${uid} AND ${target} FOR UPDATE
    ), allowance AS (
      INSERT INTO activity_clock ("userId","lastAt",credit)
      SELECT ${uid},${at},least(${seconds}::int,greatest(0,floor(extract(epoch FROM (${at}-coalesce("timedAt",${at}))))::int))
      FROM target ON CONFLICT ("userId") DO UPDATE SET
      credit=least(excluded.credit,greatest(0,floor(extract(epoch FROM (excluded."lastAt"-activity_clock."lastAt")))::int)),
      "lastAt"=greatest(activity_clock."lastAt",excluded."lastAt")
      RETURNING credit,"lastAt"
    )
    UPDATE ${table} SET ${field}=${field}+allowance.credit,"timedAt"=allowance."lastAt"${update}
    FROM target CROSS JOIN allowance WHERE ${table}.id=target.id
    RETURNING allowance.credit`;
}
