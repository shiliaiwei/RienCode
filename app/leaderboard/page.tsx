import { Trophy, Fire } from "@phosphor-icons/react/dist/ssr";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { cities } from "@/lib/league";
import KumoShell from "@/components/KumoShell";
import LiveRefresh from "@/components/LiveRefresh";
import LeaderboardFilter from "@/components/LeaderboardFilter";
import LevelPin from "@/components/LevelPin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Row = {
  name: string;
  xp: number;
  level: number;
  streak: number;
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const cityParam = (await searchParams).city || "";
  const city = cities.includes(cityParam) ? cityParam : "";
  let rows: Row[] = [];
  let totals: { members: number; xp: number } | null = null;
  let placeCounts: { city: string; members: number }[] = [];
  let offline = !db;
  if (db) {
    try {
      const visible = sql`u."isPublic"=true AND coalesce(nullif(u."leagueAlias",''),nullif(u.username,'')) IS NOT NULL`;
      const filter = city
        ? sql`WHERE ${visible} AND u."leagueCity"=${city}`
        : sql`WHERE ${visible}`;
      const [total, list, places] = await db.batch([
        db.execute(
          sql`SELECT count(*)::int members,coalesce(sum(u.xp),0)::int xp FROM "user" u ${filter}`,
        ),
        db.execute(sql`
         SELECT coalesce(nullif(u."leagueAlias",''),u.username) AS name, u.xp,u.level,u.streak
         FROM "user" u ${filter}
         ORDER BY u.xp DESC,u.level DESC,name,u.id LIMIT 100`),
        db.execute(sql`SELECT u."leagueCity" AS city,count(*)::int members FROM "user" u
          WHERE ${visible} AND u."leagueCity" IS NOT NULL AND u."leagueCity" <> ''
          GROUP BY u."leagueCity" ORDER BY members DESC,city`),
      ]);
      totals = total.rows[0] as unknown as { members: number; xp: number };
      rows = list.rows as Row[];
      placeCounts = places.rows as typeof placeCounts;
    } catch {
      offline = true;
    }
  }
  return (
    <KumoShell title="Leaderboard">
      <LiveRefresh />
      <div className="rc-account rc-rankings">
        <header className="rc-banner rc-panel">
          <div>
            <span className="rc-row">
              <img src="/flags/cambodia.svg" alt="" width={33} height={22} />
              Cambodia league
            </span>
            <h1>{city || "All Cambodia"}</h1>
            {totals && (
              <p>
                {totals.members.toLocaleString()}{" "}
                {totals.members === 1 ? "learner" : "learners"} ·{" "}
                {totals.xp.toLocaleString()} XP
              </p>
            )}
          </div>
        </header>
        <div className="rc-titlebar">
          <h2>Top learners</h2>
          <LeaderboardFilter
            city={city}
            counts={Object.fromEntries(
              placeCounts.map((p) => [p.city, p.members]),
            )}
          />
        </div>
        <section className="rc-panel rc-rank-list">
          {offline ? (
            <p role="status" className="rc-empty">
              Rankings unavailable.
            </p>
          ) : rows.length === 0 ? (
            <p className="rc-empty">No public rankings yet.</p>
          ) : (
            <ol>
              {rows.map((r, i) => (
                <li key={r.name + i}>
                  <span className="rc-place">
                    {i < 3 ? (
                      <Trophy
                        aria-label={"Rank " + (i + 1)}
                        weight="duotone"
                        size={23}
                      />
                    ) : (
                      i + 1
                    )}
                  </span>
                  <div className="rc-row">
                    <strong>{r.name}</strong>
                    <LevelPin level={r.level} size="sm" />
                  </div>
                  <span className="rc-row">
                    <Fire size={17} />
                    {r.streak} day streak
                  </span>
                  <strong>{r.xp.toLocaleString()} XP</strong>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </KumoShell>
  );
}
