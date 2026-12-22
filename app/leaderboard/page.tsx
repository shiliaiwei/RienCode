import Link from "next/link";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { cities, tier } from "@/lib/league";
import KumoShell from "@/components/KumoShell";
export const dynamic = "force-dynamic";
const tabs = ["Points", "Rewards", "Claims", "Cities", "Schools", "Leagues"];
type Row = {
  label: string;
  points: number;
  rewards: number;
  claims: number;
  members: number;
  level: number;
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ by?: string }>;
}) {
  const by = (await searchParams).by || "Points";
  const active = tabs.includes(by) ? by : "Points";
  const metric =
    active === "Rewards"
      ? "rewards"
      : active === "Claims"
        ? "claims"
        : "points";
  const group =
    active === "Cities"
      ? sql`city`
      : active === "Schools"
        ? sql`lower(school)`
        : active === "Leagues"
          ? sql`division`
          : null;
  const label = active === "Schools" ? sql`min(school)` : (group ?? sql`alias`);
  let rows: Row[] = [],
    offline = !db;
  let totals = { members: 0, points: 0, rewards: 0, claims: 0 };
  if (db)
    try {
      const members = sql`WITH members AS (
 SELECT u.id, u."leagueAlias" alias,u."leagueCity" city,u."leagueSchool" school,u.xp points,u.level,
 CASE WHEN u.level>=10 THEN 'Master' WHEN u.level>=7 THEN 'Expert' WHEN u.level>=5 THEN 'Advanced' WHEN u.level>=3 THEN 'Builder' WHEN u.level>=2 THEN 'Explorer' ELSE 'Beginner' END division,
 coalesce(sum(p.steps),0)::int rewards,count(p."claimedAt")::int claims
 FROM "user" u LEFT JOIN progress p ON u.id=p."userId"
 WHERE u."leagueAlias" IS NOT NULL AND u."leagueCity" IN (${sql.join(
   cities.map((c) => sql`${c}`),
   sql`,`,
 )}) GROUP BY u.id)`;
      const sums = sql`count(*)::int members,coalesce(sum(points),0)::int points,coalesce(sum(rewards),0)::int rewards,coalesce(sum(claims),0)::int claims`;
      const [total, list] = await db.batch([
        db.execute(sql`${members} SELECT ${sums} FROM members`),
        db.execute(sql`${members} SELECT ${label} AS label, ${sums}, max(level) AS level FROM members
 ${active === "Schools" ? sql`WHERE school IS NOT NULL` : sql``} GROUP BY ${group ?? sql`id,alias`}
 ORDER BY ${sql.identifier(metric)} DESC,label LIMIT 30`),
      ]);
      totals = total.rows[0] as typeof totals;
      rows = list.rows as Row[];
    } catch {
      offline = true;
    }
  return (
    <KumoShell title="Leaderboard">
      <main className="mx-auto grid w-full max-w-4xl gap-6 px-5 py-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-semibold">Cambodia league</h1>
          <Link className="underline" href="/profile">
            My rewards & membership
          </Link>
        </header>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Object.entries(totals).map(([k, n]) => (
            <div
              key={k}
              className="rounded-xl border border-kumo-line bg-kumo-base p-4 capitalize"
            >
              <strong className="block text-2xl">
                {offline ? "—" : n.toLocaleString()}
              </strong>
              {k}
            </div>
          ))}
        </div>
        <nav className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <Link
              key={t}
              aria-current={t === active ? "page" : undefined}
              className={
                "rounded-full border border-kumo-line px-4 py-2 " +
                (active === t ? "bg-emerald-300 text-black" : "")
              }
              href={"/leaderboard?by=" + t}
            >
              {t}
            </Link>
          ))}
        </nav>
        <section className="rounded-xl border border-kumo-line bg-kumo-base p-5">
          <h2 className="mb-4 text-xl font-semibold">
            Top {active.toLowerCase()}
          </h2>
          {offline
            ? "Rankings unavailable."
            : !rows.length
              ? "No entries yet."
              : rows.map((r, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 border-t border-kumo-line py-4"
                  >
                    <span>{i + 1}</span>
                    <div className="min-w-0 flex-1 break-words">
                      <strong>{r.label}</strong>
                      <div className="text-sm">
                        {group
                          ? r.members +
                            (r.members === 1 ? " member" : " members")
                          : tier(r.level)[0] + " · Level " + r.level}
                      </div>
                    </div>
                    <strong>
                      {r[metric].toLocaleString()}{" "}
                      {metric === "points"
                        ? "XP"
                        : r[metric] === 1
                          ? metric.slice(0, -1)
                          : metric}
                    </strong>
                  </div>
                ))}
        </section>
      </main>
    </KumoShell>
  );
}
