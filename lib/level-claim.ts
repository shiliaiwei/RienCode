import { sql } from "drizzle-orm";

export function validClaim(
  body: Record<string, unknown> | null,
  uid: string,
): body is { owner: string; level: number } {
  return (
    !!body &&
    Object.keys(body).length === 2 &&
    body.owner === uid &&
    typeof body.level === "number" &&
    Number.isSafeInteger(body.level) &&
    body.level > 0 &&
    body.level <= 2147483647
  );
}

// Claim through the earned level in one write. The requested value is only
// a precondition, never the source of the badge, account ID, level or XP.
export function claimLevelQuery(uid: string, expected: number) {
  return sql`
    UPDATE "user" SET "claimedLevel" = level
    WHERE id = ${uid} AND level = ${expected}
      AND level = 1 + xp / 100 AND "claimedLevel" < level
    RETURNING "claimedLevel"`;
}
