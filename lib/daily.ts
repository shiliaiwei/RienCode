import { sql } from "drizzle-orm";
import { grade } from "./assess";
import { lessonId } from "./path";

// Consistent with the hint quota and leaderboard's Cambodia calendar.
export const dailyDay = sql`(now() AT TIME ZONE 'Asia/Phnom_Penh')::date`;
export function dailyDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Phnom_Penh", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
export function validDailyCode(value: unknown): value is string {
  return typeof value === "string" && value.length <= 15000 && !value.includes("\0") &&
    grade(lessonId("html", 0), value) === 2;
}
// Consecutive completed days ending today or yesterday. A missed day resets the
// current streak without removing any historical reward or completion.
export function streakQuery(uid: unknown, through = dailyDay) {
  return sql<number>`(SELECT count(*)::int FROM (
    SELECT day::date AS d, row_number() OVER (ORDER BY day DESC)::int AS n,
      max(day::date) OVER () AS latest
    FROM daily_practice WHERE "userId"=${uid} AND completed AND day<=${through}::text
  ) streak_days WHERE latest >= ${through}-1 AND d=latest-(n-1))`;
}
export function dailyAwardQuery(uid: string) {
  return sql`
  WITH earned AS (
    INSERT INTO daily_practice(id,"userId",day,completed,"xpEarned")
    VALUES (${crypto.randomUUID()},${uid},${dailyDay}::text,true,5)
    ON CONFLICT ("userId",day) DO UPDATE SET completed=true,"xpEarned"=5
    WHERE NOT daily_practice.completed RETURNING "userId"
  ), logged AS (
    INSERT INTO learning_activity (id,"userId",target,action)
    SELECT ${crypto.randomUUID()},"userId",'/daily','daily' FROM earned
  )
  UPDATE "user" SET xp=xp+5,level=((xp+5)/100)+1,
    streak=1+CASE WHEN EXISTS (
      SELECT 1 FROM daily_practice WHERE "userId"=${uid} AND completed AND day=(${dailyDay}-1)::text
    ) THEN ${streakQuery(uid, sql`(${dailyDay}-1)`)} ELSE 0 END
  WHERE id IN (SELECT "userId" FROM earned) RETURNING xp,level,streak`;
}
