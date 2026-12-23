import { sql } from "drizzle-orm";
import { bounds } from "./profile-activity";

// All times in learning_activity are UTC timestamps without a time zone.
// Return counts only. Never pass lesson targets or other event content to clients.
export function activityQuery(uid: string, asOf: number) {
  const { monday, start } = bounds(asOf);
  const utc = (ms: number) =>
    sql`(${new Date(ms).toISOString()}::timestamptz AT TIME ZONE 'UTC')`;
  return sql`
    WITH recent AS (
      SELECT "createdAt" AS stamp, action
      FROM learning_activity
      WHERE "userId"=${uid} AND "createdAt">=${utc(monday)} AND "createdAt"<${utc(asOf)}
        AND action IN ('first','finish','claim','daily','quiz','view','start','run','check','hint')
    ), slots AS (
      SELECT 'day' AS kind, floor(extract(epoch FROM (stamp-${utc(monday)}))/86400)::int AS slot,action FROM recent
      UNION ALL
      SELECT 'hour',floor(extract(epoch FROM (stamp-${utc(start)}))/3600)::int,action FROM recent WHERE stamp>=${utc(start)}
    )
    SELECT kind,slot,
      count(*) FILTER (WHERE action IN ('first','finish','claim','daily'))::int * 5 AS xp,
      count(*) FILTER (WHERE action='finish')::int AS lessons,
      count(*) FILTER (WHERE action IN ('first','finish'))::int AS missions,
      count(*) FILTER (WHERE action IN ('quiz','view','start','run','check','hint','first','finish','daily'))::int AS actions
    FROM slots GROUP BY kind,slot
    UNION ALL
    SELECT 'lifetime',count(DISTINCT ("createdAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Phnom_Penh')::date)::int,0,0,0,0
    FROM learning_activity WHERE "userId"=${uid} AND "createdAt"<${utc(asOf)}
      AND action IN ('first','finish','claim','daily')
  `;
}
