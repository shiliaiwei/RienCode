import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { cities } from "@/lib/league";
import Link from "next/link";
import LiveRefresh from "@/components/LiveRefresh";
import LeaderboardFilter from "@/components/LeaderboardFilter";
import LevelPin from "@/components/LevelPin";
import { AwardCatalog, MemberTier } from "@/components/AchievementSystem";
import { Trophy, Gift, Lightning, Flame, Crown, LockSimple, Sparkle } from "@phosphor-icons/react/dist/ssr";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Row = {
  name: string;
  username: string | null;
  image: string | null;
  city: string | null;
  school: string | null;
  xp: number;
  level: number;
  streak: number;
  rewards: number;
  claims: number;
  lessonClaims: number;
  dailyClaims: number;
  badgeClaims: number;
  dailyPeak: number;
  todayPoints: number;
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; range?: string; track?: string }>;
}) {
  const cityParam = (await searchParams).city || "";
  const city = cities.includes(cityParam) ? cityParam : "";
  const params=await searchParams; const rangeParam=params.range||"all"; const range=["1-10","11-50","51-100"].includes(rangeParam)?rangeParam:"all";
  const track=["points","claims","daily","streak"].includes(params.track||"")?params.track!:"points";
  const order=track==="claims"?sql`claims DESC, u.xp DESC`:track==="daily"?sql`"dailyPeak" DESC, "todayPoints" DESC, u.xp DESC`:track==="streak"?sql`u.streak DESC, u.xp DESC`:sql`u.xp DESC, u.level DESC`;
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
          SELECT u.name AS name, u.username,
                 u.image, coalesce(nullif(u."leagueCity",''),u.location) AS city, u."leagueSchool" AS school,
                 u.xp, u.level, u.streak,
                 coalesce(sum(p.steps),0)::int AS rewards,
                 count(p."claimedAt")::int AS claims,
                 count(p."claimedAt")::int AS "lessonClaims",
                 coalesce((SELECT count(*)::int FROM daily_practice d WHERE d."userId"=u.id AND d.completed),0) AS "dailyClaims",
                 coalesce((SELECT count(*)::int FROM user_badge b WHERE b."userId"=u.id),0) AS "badgeClaims",
                 coalesce((SELECT max(d."xpEarned")::int FROM daily_practice d WHERE d."userId"=u.id),0) AS "dailyPeak",
                 coalesce((SELECT sum(d."xpEarned")::int FROM daily_practice d WHERE d."userId"=u.id AND d.day=to_char(now(),'YYYY-MM-DD')),0) AS "todayPoints"
          FROM "user" u LEFT JOIN progress p ON u.id = p."userId"
          ${filter}
          GROUP BY u.id
          HAVING u.name IS NOT NULL
          ORDER BY ${order}, name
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
  const podium = [rows[1], rows[0], rows[2]].map((r, i) => ({ r, rank: [2, 1, 3][i] })).filter(x => x.r);
  const claimTotal = rows.reduce((a,r)=>a+(r.claims||0)+(r.dailyClaims||0)+(r.badgeClaims||0),0);
  const radarRaw = [totals?.xp||0, claimTotal, Math.max(0,...rows.map(r=>r.dailyPeak||0)), Math.max(0,...rows.map(r=>r.streak||0)), totals?.members||0];
  const radarMax = Math.max(1, ...radarRaw);
  const radarPts = radarRaw.map((v,i)=>{const a=-Math.PI/2+i*2*Math.PI/5;const d=18+62*Math.min(1,v/radarMax);return `${100+d*Math.cos(a)},${100+d*Math.sin(a)}`}).join(" ");
  const rewardVault = [
    {name:"Lesson", value:rows.reduce((a,r)=>a+(r.lessonClaims||0),0), color:"#00D5C8", deep:"#063B4D"},
    {name:"Daily", value:rows.reduce((a,r)=>a+(r.dailyClaims||0),0), color:"#FFC800", deep:"#5C4300"},
    {name:"Badge", value:rows.reduce((a,r)=>a+(r.badgeClaims||0),0), color:"#D09AFF", deep:"#3D1D63"},
  ];
  return (
    <div className="public-profile">
      <header className="public-top"><Link href="/" className="public-brand"><img src="/logo-primary.png" alt="RienCode" /><strong>RienCode</strong></Link><nav><Link href="/courses">Courses</Link><Link href="/leaderboard">Leaderboard</Link><Link href="/login">Sign in</Link></nav></header>
      <LiveRefresh />
      <main className="mx-auto grid w-full max-w-4xl gap-6 px-5 py-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-3 text-3xl font-semibold">
            <img src="/flags/cambodia.svg" alt="Cambodia flag" width={54} height={36} className="cambodia-flag" />
            Leaderboard
          </h1>
          <span className="reward-claim-text">{city || "All Cambodia"}</span>
        </header>

        <div className="leader-stats">
          <div className="reward-claim-text rounded-xl border border-kumo-line bg-kumo-base p-4">
            <strong className="block text-2xl">{offline || !totals ? "—" : totals.members.toLocaleString()}</strong>
            Users
          </div>
          <div className="reward-claim-text rounded-xl border border-kumo-line bg-kumo-base p-4">
            <strong className="block text-2xl">{offline || !totals ? "—" : totals.xp.toLocaleString()}</strong>
            Total
          </div>
          <div className="reward-claim-text rounded-xl border border-kumo-line bg-kumo-base p-4"><strong className="block text-2xl">{rows.reduce((a,r)=>a+(r.claims||0)+(r.dailyClaims||0)+(r.badgeClaims||0),0).toLocaleString()}</strong>Unlocks</div>
          <div className="reward-claim-text rounded-xl border border-kumo-line bg-kumo-base p-4"><strong className="block text-2xl">{Math.max(0,...rows.map(r=>r.dailyPeak||0)).toLocaleString()}</strong>Maximum</div>
        </div>
        <nav className="leader-game-grid" aria-label="Track by">{([["points","Score","XP",Trophy,"#006FE8"],["claims","Rewards","Unlocks",Gift,"#8B3DFF"],["daily","Peak","Session",Lightning,"#FF9600"],["streak","Streak","Days",Flame,"#E11D48"]] as const).map(([k,label,sub,Icon,color])=><Link key={k} className={`leader-game-card${track===k?" active":""}`} style={{"--game":color} as React.CSSProperties} href={`/leaderboard?${new URLSearchParams({...(city?{city}:{}),...(range!=="all"?{range}:{}),track:k}).toString()}`}><span className="leader-game-icon"><Icon size={34} weight="fill" /></span><span><strong>{label}</strong><small>{sub}</small></span></Link>)}</nav>

        <LeaderboardFilter city={city} counts={Object.fromEntries(placeCounts.map((p) => [p.city, p.members]))} />
        <nav className="rank-range" aria-label="Rank range">{["all","1-10","11-50","51-100"].map(r=><Link key={r} className={range===r?"active":""} href={`/leaderboard?${new URLSearchParams({...(city?{city}:{}),...(r!=="all"?{range:r}:{}),track}).toString()}`}>{r==="all"?"All":r}</Link>)}</nav>

        <section className="leader-arena">
          <div className="leader-podium-wrap">
            <h2><Crown size={26} weight="fill" /> Podium</h2>
            {podium.length ? <div className="leader-podium">{podium.map(({r,rank})=><article key={rank} className={`podium-place place-${rank}`}>
              <span className="podium-rank">{rank===1?"1ST":rank===2?"2ND":"3RD"}</span>
              <span className="podium-avatar">{r.image?<img src={r.image} alt=""/>:<b>{r.name.slice(0,1).toUpperCase()}</b>}</span>
              {r.username?<Link href={`/${r.username}`}><strong>{r.name}</strong></Link>:<strong>{r.name}</strong>}
              <LevelPin level={r.level} size="sm" />
              <span className="podium-xp">{r.xp.toLocaleString()} XP</span>
              <span className="podium-step">{rank}</span>
            </article>)}</div> : <p className="leader-empty">Empty.</p>}
          </div>
          <div className="leader-radar">
            <h2>Metrics Radar</h2>
            <svg viewBox="0 0 200 200" role="img" aria-label="Leaderboard power radar">
              {[80,60,40,20].map(d=><polygon key={d} points={[0,1,2,3,4].map(i=>{const a=-Math.PI/2+i*2*Math.PI/5;return `${100+d*Math.cos(a)},${100+d*Math.sin(a)}`}).join(" ")} className="radar-grid" />)}
              <polygon points={radarPts} className="radar-shape" />
            </svg>
            <div className="radar-labels"><span>XP</span><span>Claims</span><span>Daily</span><span>Fire</span><span>Users</span></div>
          </div>
        </section>
        <section className="reward-vault">
          <h2><Sparkle size={26} weight="fill" /> Vault</h2>
          <div className="reward-vault-grid">{rewardVault.map(r=><article key={r.name} className={`reward-vault-card${r.value>0?" unlocked":" locked"}`} style={{"--vault":r.color,"--vault-deep":r.deep} as React.CSSProperties}>
            <span className="vault-icon">{r.value>0?<Gift size={42} weight="fill"/>:<LockSimple size={42} weight="fill"/>}</span>
            <strong>{r.name}</strong><span>{r.value.toLocaleString()} claimed</span><em>{r.value>0?"UNLOCKED":"LOCKED"}</em>
          </article>)}</div>
        </section>
        <section className="rounded-xl border border-kumo-line bg-kumo-base p-5">
          <h2 className="mb-4 text-xl font-semibold">Top learners{city ? ` in ${city}` : ""}</h2>
          {offline
            ? "Rankings unavailable."
            : !rows.length
              ? "Empty."
              : rows.map((r,i)=>({r,rank:i+1})).filter(({rank})=>range==="all"||(range==="1-10"?rank<=10:range==="11-50"?rank>=11&&rank<=50:rank>=51)).map(({r,rank}) => (
                  <div key={r.name + rank} className="flex items-center gap-4 border-t border-kumo-line py-4">
                    <span className="w-10 text-center font-bold">#{rank}</span>
                    {r.image ? (
                      <img src={r.image} alt="" width={44} height={44} style={{ borderRadius: "50%", objectFit: "cover", height: 44 }} />
                    ) : (
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#272727] font-bold">
                        {r.name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0 flex-1 break-words">
                      <span className="flex flex-wrap items-center gap-2">{r.username?<Link href={`/${r.username}`}><strong className="reward-claim-text">{r.name}</strong></Link>:<strong className="reward-claim-text">{r.name}</strong>}<LevelPin level={r.level} size="sm" /><MemberTier level={r.level} compact /></span>
                      <div className="text-sm">
                        {[r.username?`@${r.username}`:null,r.city, r.school, `Level ${r.level}`, `Lesson ${r.lessonClaims||0}`, `Daily ${r.dailyClaims||0}`, `Badge ${r.badgeClaims||0}`, `Today ${r.todayPoints||0} pts`].filter(Boolean).join(" · ")}
                      </div>
                    </div>
                    <div className="leader-metrics">
                      <span><strong>{r.xp.toLocaleString()}</strong><small>XP</small></span>
                      <span><strong>{(r.lessonClaims||0)+(r.dailyClaims||0)+(r.badgeClaims||0)}</strong><small>Unlocks</small></span>
                      <span><strong>{r.dailyPeak||0}</strong><small>Peak</small></span>
                      <span className="leader-streak"><strong>{r.streak}</strong><small>Streak</small></span>
                    </div>
                  </div>
                ))}
        </section>
        <AwardCatalog />
      </main>
    </div>
  );
}
