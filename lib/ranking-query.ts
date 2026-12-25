import { sql } from "drizzle-orm";
import { db } from "./db";
import { displayName, reservedUsernames, usernamePattern } from "./identity";
import { provinces, cityAliases } from "./league";
import { rankingPerPage, type RankingFilters } from "./rankings";
import { currentLesson, lessonScore } from "./score";

export type Standing = {
  name: string;
  username: string | null;
  image: string | null;
  level: number | null;
  members: number;
  score: number;
  rank: number | null;
};

const listed = sql`u."isPublic" AND u."showInRankings"
  AND u.username ~ ${usernamePattern} AND lower(u.username) NOT IN ${reservedUsernames}`;
const region = sql`CASE u."leagueCity" ${sql.join(
  Object.entries(cityAliases).map(
    ([city, province]) => sql`WHEN ${city} THEN ${province}`,
  ),
  sql` `,
)} ELSE u."leagueCity" END`;
const enrolled = sql`nullif(trim(u."leagueAlias"), '') IS NOT NULL
  AND u."leagueCity" IN ${[...provinces, ...Object.keys(cityAliases)]}`;
const regional = sql`${enrolled} AND u."showRegion"`;

// The same scope governs ranks and aggregates. Neither the
// display order for ties nor the 10-row page changes anyone's rank.
export function standingsQuery({ view, city, page }: RankingFilters) {
  // League city: All Cambodia shows province totals (region sharing);
  // a chosen province shows its league members by alias (join by province).
  const byRegion = view === "league" && !city;
  const scope =
    view === "league" ? (byRegion ? regional : enrolled) : sql`true`;
  const display =
    view === "league" && city ? sql`u."leagueAlias"` : sql`u.name`;
  const group = byRegion
    ? sql`SELECT region AS name, NULL::text AS username, NULL::text AS image,
        NULL::int AS level, count(*)::int AS members, sum(score)::bigint AS score
        FROM learners GROUP BY region`
    : sql`SELECT name, username, image, level, 1 AS members, score FROM learners`;
  return sql`
    WITH learners AS (
      SELECT ${display} AS name, u.username, u.image, u.level,
        ${byRegion ? region : sql`NULL::text`} AS region,
        coalesce(sum(${lessonScore}), 0)::int AS score
      FROM "user" u
      LEFT JOIN progress ON progress."userId" = u.id AND ${currentLesson}
      WHERE ${listed} AND ${scope} ${city ? sql`AND ${region} = ${city}` : sql``}
      GROUP BY u.id
    ), entries AS (${group})
    SELECT name, username, image, level, members, score,
      CASE WHEN score > 0 THEN rank() OVER (ORDER BY score DESC)::int END AS rank,
      sum(members) OVER ()::int AS users, sum(score) OVER ()::bigint AS total,
      count(*) OVER ()::int AS entries
    FROM entries
    ORDER BY score DESC, lower(coalesce(username, name)), coalesce(username, name)
    LIMIT ${rankingPerPage} OFFSET ${(page - 1) * rankingPerPage}`;
}

export async function readRankings(filters: RankingFilters) {
  if (!db) return null;
  const scores = db.execute(standingsQuery(filters));
  const counts: Record<string, number> = {};
  const [table, regions] =
    filters.view === "league"
      ? await db.batch([
          scores,
          db.execute(sql`
      SELECT ${region} AS city, count(*)::int AS members
      FROM "user" u WHERE ${listed} AND ${regional} GROUP BY 1`),
        ])
      : [await scores];
  if (regions) {
    for (const row of regions.rows)
      counts[String(row.city)] = Number(row.members);
  }
  const rows = table.rows.map(
    ({ name, username, image, level, members, score, rank }) => ({
      name: displayName(
        name == null ? null : String(name),
        username == null ? null : String(username),
      ),
      username: username === null ? null : String(username),
      image: image === null ? null : String(image),
      level: level === null ? null : Number(level),
      members: Number(members),
      score: Number(score),
      rank: rank === null ? null : Number(rank),
    }),
  );
  const entries = Number(table.rows[0]?.entries ?? 0);
  return {
    rows,
    counts,
    users: Number(table.rows[0]?.users ?? 0),
    total: Number(table.rows[0]?.total ?? 0),
    entries,
    perPage: rankingPerPage,
    hasNext: filters.page * rankingPerPage < entries,
  };
}
