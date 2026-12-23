import Link from "next/link";
import {
  Crown,
  MapPin,
  Trophy,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { auth } from "@/auth";
import LiveRefresh from "@/components/LiveRefresh";
import LeaderboardFilter from "@/components/LeaderboardFilter";
import MemberIdentity from "@/components/MemberIdentity";
import { readRankings, type Standing } from "@/lib/ranking-query";
import {
  bands,
  inBand,
  rankingFilters,
  rankingLink,
  type RankingParams,
} from "@/lib/rankings";
import "./standings.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const views = [
  ["top", "Top", Trophy],
  ["region", "Region", MapPin],
  ["league", "League", UsersThree],
] as const;
const format = (value: number) => value.toLocaleString("en-US");
const destination = (item: Standing) =>
  item.username
    ? "/" + encodeURIComponent(item.username)
    : rankingLink("region", item.name);

function Identity({ item }: { item: Standing }) {
  return (
    <>
      <span className="stand-avatar" aria-hidden="true">
        {!item.username ? (
          <MapPin size={24} weight="fill" />
        ) : item.image ? (
          <img src={item.image} alt="" referrerPolicy="no-referrer" />
        ) : (
          Array.from(item.name)[0]?.toUpperCase()
        )}
      </span>
      {item.username && item.level !== null ? (
        <MemberIdentity
          name={item.name}
          username={item.username}
          level={item.level}
        />
      ) : (
        <div className="rc-member">
          <strong className="rc-member-name">{item.name}</strong>
          <span className="rc-member-handle">
            {format(item.members)} {item.members === 1 ? "user" : "users"}
          </span>
        </div>
      )}
    </>
  );
}

function Podium({ rows }: { rows: Standing[] }) {
  const leaders = rows.filter((r) => r.rank !== null && r.rank <= 3);
  // A tie can spill beyond three places. Don't feature only some tied users.
  if (!leaders.length || leaders.length > 3) return null;
  const separate =
    leaders.length === 3 && leaders.every((r, i) => r.rank === i + 1);
  return (
    <section
      className="stand-podium"
      aria-label="Podium"
      data-stepped={separate}
    >
      {leaders.map((item) => (
        <Link
          key={item.username || item.name}
          className="stand-place"
          href={destination(item)}
          prefetch={false}
          data-rank={item.rank}
        >
          <span className="stand-place-rank">
            {item.rank === 1 && <Crown size={19} weight="fill" />}#{item.rank}
          </span>
          <Identity item={item} />
          <strong className="stand-points">{format(item.score)}</strong>
        </Link>
      ))}
    </section>
  );
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<RankingParams>;
}) {
  const filters = rankingFilters(await searchParams);
  const { view, city, range } = filters;
  const [board, session] = await Promise.all([
    readRankings(filters).catch(() => null),
    auth().catch(() => null),
  ]);
  const all = board?.rows ?? [];
  const visible = all.filter((row) => inBand(row.rank, range));
  const title =
    view === "top"
      ? "Top learners"
      : view === "league"
        ? "Cambodia league"
        : city || "Regions";
  const best = all[0]?.score ?? 0;
  return (
    <div className="public-profile standings-page">
      <header className="public-top">
        <Link href="/" className="public-brand">
          <img src="/logo-primary.png" alt="" />
          <strong>RienCode</strong>
        </Link>
        <nav>
          <Link href="/courses">Courses</Link>
          {session?.user?.id ? (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/settings#privacy">Privacy</Link>
            </>
          ) : (
            <Link href="/login?callbackUrl=%2Fleaderboard">Sign in</Link>
          )}
        </nav>
      </header>
      <LiveRefresh />
      <main className="standings">
        <header className="stand-title">
          <h1>Leaderboard</h1>
          <span>
            <img src="/flags/cambodia.svg" alt="" width={28} height={18} />
            Cambodia
          </span>
        </header>
        <nav className="stand-views" aria-label="Rankings">
          {views.map(([key, label, Icon]) => (
            <Link
              key={key}
              href={rankingLink(key)}
              data-view={key}
              aria-current={view === key ? "page" : undefined}
              scroll={false}
            >
              <Icon size={22} weight={view === key ? "fill" : "regular"} />
              {label}
            </Link>
          ))}
        </nav>
        {view === "region" && (
          <LeaderboardFilter city={city} counts={board?.counts ?? {}} />
        )}
        <dl className="stand-totals">
          <div>
            <dt>Total users</dt>
            <dd>{board ? format(board.users) : "—"}</dd>
          </div>
          <div>
            <dt>Total score</dt>
            <dd>{board ? format(board.total) : "—"}</dd>
          </div>
          <div>
            <dt>Top score</dt>
            <dd>{board ? format(best) : "—"}</dd>
          </div>
        </dl>
        {(range === "all" || range === "1-10") && <Podium rows={all} />}
        <section className="stand-table" aria-labelledby="stand-heading">
          <header className="stand-title">
            <h2 id="stand-heading">{title}</h2>
            <nav className="rank-range" aria-label="Rank range">
              {bands.map((band) => (
                <Link
                  key={band}
                  href={rankingLink(view, city, band)}
                  scroll={false}
                  aria-current={range === band ? "page" : undefined}
                >
                  {band === "all" ? "Top 100" : band.replace("-", "–")}
                </Link>
              ))}
            </nav>
          </header>
          {!board ? (
            <p role="status">Rankings unavailable.</p>
          ) : !visible.length ? (
            <p role="status">
              {all.length
                ? "No entries in this range."
                : "No ranked scores yet."}
            </p>
          ) : (
            <>
              <div className="stand-row stand-columns" aria-hidden="true">
                <span>Rank</span>
                <span>{view === "region" && !city ? "Region" : "Learner"}</span>
                <span>Score</span>
              </div>
              <ol>
                {visible.map((item) => (
                  <li key={item.username || item.name}>
                    <Link
                      className="stand-row"
                      href={destination(item)}
                      prefetch={false}
                    >
                      <span className="stand-index" data-rank={item.rank}>
                        {item.rank ? (
                          "#" + item.rank
                        ) : (
                          <span aria-label="Unranked">—</span>
                        )}
                      </span>
                      <Identity item={item} />
                      <span className="stand-points">
                        {format(item.score)}
                        <span className="sr-only"> points</span>
                        {best > 0 && (
                          <span className="stand-track" aria-hidden="true">
                            <i
                              style={{ width: (item.score / best) * 100 + "%" }}
                            />
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
        <details className="stand-rules">
          <summary>How rankings work</summary>
          <p>
            Each graded mission adds 50 points once, up to 100 per lesson. Equal
            scores share a rank. Your first graded mission earns your first
            rank.
          </p>
          <p>
            Top includes public learners who share their scores. League includes
            Cambodia league members. Region adds up the scores of members who
            share their region. Choose a city to see local ranks.
          </p>
        </details>
      </main>
    </div>
  );
}
