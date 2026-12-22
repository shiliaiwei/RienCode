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
  image: string | null;
  city: string | null;
  school: string | null;
  xp: number;
  level: number;
  streak: number;
  rewards: number;
  claims: number;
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
      const filter = city ? sql`WHERE u."isPublic" = true AND u."leagueCity" = ${city}` : sql`WHERE u."isPublic" = true`;
      const [total, list, places] = await db.batch([
        db.execute(sql`SELECT count(*)::int members, coalesce(sum(u.xp),0)::int xp FROM "user" u ${filter}`),
        db.execute(sql`
          SELECT coalesce(nullif(u."leagueAlias",''), nullif(u.username,''), u.name) AS name,
                 u.image, u."leagueCity" AS city, u."leagueSchool" AS school,
                 u.xp, u.level, u.streak,
                 coalesce(sum(p.steps),0)::int AS rewards,
                 count(p."claimedAt")::int AS claims
          FROM "user" u LEFT JOIN progress p ON u.id = p."userId"
          ${filter}
          GROUP BY u.id
          HAVING coalesce(nullif(u."leagueAlias",''), nullif(u.username,''), u.name) IS NOT NULL
          ORDER BY u.xp DESC, u.level DESC, name
          LIMIT 100`),
        db.execute(sql`
          SELECT u."leagueCity" AS city, count(*)::int members
          FROM "user" u
          WHERE u."isPublic" = true AND u."leagueCity" IS NOT NULL AND u."leagueCity" <> ''
          GROUP BY u."leagueCity" ORDER BY members DESC, city`),
      ]);
      totals = total.rows[0] as unknown as { members: number; xp: number };
      rows = list.rows as Row[];
      placeCounts = places.rows as typeof placeCounts;
    } catch {
      offline = true;
    }
  }
  const countFor = (c: string) => placeCounts.find((p) => p.city === c)?.members;
  return (
    <KumoShell title="Leaderboard">
      <LiveRefresh />
      <main className="mx-auto grid w-full max-w-4xl gap-6 px-5 py-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-3 text-3xl font-semibold">
            <img src="/flags/cambodia.svg" alt="Cambodia flag" width={54} height={36} className="cambodia-flag" />
            Cambodia leaderboard
          </h1>
          <span className="reward-claim-text">{city || "All Cambodia"}</span>
        </header>

        <div className="grid grid-cols-2 gap-3">
          <div className="reward-claim-text rounded-xl border border-kumo-line bg-kumo-base p-4">
            <strong className="block text-2xl">{offline || !totals ? "—" : totals.members.toLocaleString()}</strong>
            Real members
          </div>
          <div className="reward-claim-text rounded-xl border border-kumo-line bg-kumo-base p-4">
            <strong className="block text-2xl">{offline || !totals ? "—" : totals.xp.toLocaleString()}</strong>
            Total XP
          </div>
        </div>

        <LeaderboardFilter city={city} counts={Object.fromEntries(placeCounts.map((p) => [p.city, p.members]))} />

        <section className="rounded-xl border border-kumo-line bg-kumo-base p-5">
          <h2 className="mb-4 text-xl font-semibold">Top learners{city ? ` in ${city}` : ""}</h2>
          {offline
            ? "Rankings unavailable."
            : !rows.length
              ? "No real members yet."
              : rows.map((r, i) => (
                  <div key={r.name + i} className="flex items-center gap-4 border-t border-kumo-line py-4">
                    <span className="w-8 text-center font-bold">{i + 1}</span>
                    {r.image ? (
                      <img src={r.image} alt="" width={44} height={44} style={{ borderRadius: "50%", objectFit: "cover", height: 44 }} />
                    ) : (
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#272727] font-bold">
                        {r.name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0 flex-1 break-words">
                      <span className="flex flex-wrap items-center gap-2"><strong className="reward-claim-text">{r.name}</strong><LevelPin level={r.level} size="sm" /></span>
                      <div className="text-sm">
                        {[r.city, r.school, `Level ${r.level}`, `${r.streak} day streak`].filter(Boolean).join(" · ")}
                      </div>
                    </div>
                    <strong className="reward-claim-text">{r.xp.toLocaleString()} XP</strong>
                  </div>
                ))}
        </section>
      </main>
    </KumoShell>
  );
}
