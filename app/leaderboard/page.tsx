import Link from "next/link";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { cities } from "@/lib/league";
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
  const session = await auth();
  if (db && session?.user?.id) { try { const [me] = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
    if (me && !me.leagueAlias) await db.update(users).set({ leagueAlias: me.username || me.name || "Learner", leagueCity: me.leagueCity || "Phnom Penh" }).where(eq(users.id, me.id));
  } catch {} }
  let rows: Row[] = [],
    offline = !db;
  let totals = { members: 0, points: 0, rewards: 0, claims: 0 };
  if (db)
    try {
      const members = sql`WITH members AS (
 SELECT u.id, u."leagueAlias" alias,u."leagueCity" city,u."leagueSchool" school,u.xp points,u.level,
 CASE WHEN u.level>=10 THEN 'Master' WHEN u.level>=7 THEN 'Expert' WHEN u.level>=5 THEN 'Elite' WHEN u.level>=3 THEN 'Pro' WHEN u.level>=2 THEN 'Explorer' ELSE 'Beginner' END division,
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
          <h1 className="flex items-center gap-3 text-3xl font-semibold"><img src="/flags/cambodia.svg" alt="Cambodia flag" width={54} height={36} className="cambodia-flag"/>Cambodia league · Auto-joined</h1>
          <Link className="reward-claim-text underline" href="/profile">
            My rewards & membership
          </Link>
        </header>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Object.entries(totals).map(([k, n]) => (
            <div
              key={k}
              className="reward-claim-text rounded-xl border border-kumo-line bg-kumo-base p-4 capitalize"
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
                "leaderboard-tab rounded-full border border-kumo-line px-4 py-2 " +
                (active === t ? "logo-active-tab" : "")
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
                      <strong className="reward-claim-text">{r.label}</strong>
                      <div className="text-sm">
                        {group
                          ? r.members +
                            (r.members === 1 ? " member" : " members")
                          : "Level " + r.level}
                      </div>
                    </div>
                    <strong className="reward-claim-text">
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
