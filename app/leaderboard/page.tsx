import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  CaretLeft,
  CaretRight,
  Crown,
  MapPin,
  Trophy,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { MarkGithubIcon } from "@primer/octicons-react";
import { auth } from "@/auth";
import LiveRefresh from "@/components/LiveRefresh";
import LeaderboardBackdrop from "@/components/LeaderboardBackdrop";
import LeaderboardFilter from "@/components/LeaderboardFilter";
import MemberIdentity from "@/components/MemberIdentity";
import { readGithubDevs } from "@/lib/github-rank";
import { readRankings, type Standing } from "@/lib/ranking-query";
import {
  bands,
  inBand,
  rankingFilters,
  rankingLink,
  type RankingParams,
} from "@/lib/rankings";
import "./standings.css";

export const metadata: Metadata = {
  title: "Leaderboard | RienCode",
  description:
    "RienCode learner rankings, Top Dev GitHub developers in Cambodia, and global Top rank GitHub developers, ranked by followers.",
};
export const dynamic = "force-dynamic";
export const revalidate = 0;

const views = [
  ["top", "RienCode", Trophy],
  ["region", "Region", MapPin],
  ["league", "League", UsersThree],
  ["github", "Top Dev", null],
  ["global", "Top rank", null],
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
  const { view, city, range, page } = filters;
  const isGithub = view === "github" || view === "global";
  const [board, github, session] = await Promise.all([
    isGithub
      ? Promise.resolve(null)
      : readRankings(filters).catch(() => null),
    isGithub
      ? readGithubDevs("", view === "global", page).catch(() => null)
      : Promise.resolve(null),
    auth().catch(() => null),
  ]);
  const all = board?.rows ?? [];
  const visible = all.filter((row) => inBand(row.rank, range));
  const devs = github?.rows ?? [];
  const title =
    view === "global"
      ? "Top rank · Global"
      : view === "github"
        ? "Top Dev · Cambodia"
      : view === "top"
        ? "RienCode rank"
        : view === "league"
          ? "Cambodia league"
          : city || "Regions";
  const best = all[0]?.score ?? 0;
  const bestFollowers = github?.rows[0]?.followers ?? 0;
  const shownFrom = devs.length ? (page - 1) * (github?.perPage ?? 30) + 1 : 0;
  const shownTo = shownFrom ? shownFrom + devs.length - 1 : 0;
  // Both GitHub ranks paginate 30 users at a time with no app page cap:
  // Next keeps loading more users while GitHub returns another page.
  const pagination = isGithub && (github || page > 1) && (
    <nav className="stand-pagination" aria-label="GitHub pages">
      {page > 1 ? (
        <Link
          href={rankingLink(view, "", "all", page - 1)}
          prefetch={false}
          rel="prev"
        >
          <CaretLeft size={18} aria-hidden="true" />
          Previous
        </Link>
      ) : (
        <span aria-disabled="true">
          <CaretLeft size={18} aria-hidden="true" />
          Previous
        </span>
      )}
      <strong aria-current="page">Page {format(page)}</strong>
      {github?.hasNext ? (
        <Link
          href={rankingLink(view, "", "all", page + 1)}
          prefetch={false}
          rel="next"
        >
          Next
          <CaretRight size={18} aria-hidden="true" />
        </Link>
      ) : (
        <span aria-disabled="true">
          Next
          <CaretRight size={18} aria-hidden="true" />
        </span>
      )}
    </nav>
  );
  return (
    <div className="public-profile standings-page">
      <LeaderboardBackdrop />
      <header className="public-top">
        <Link href="/" className="public-brand">
          <Image src="/logo-primary.png" alt="" width={128} height={72} sizes="64px" />
          <strong>RienCode</strong>
        </Link>
        <nav>
          <Link href="/courses">Courses</Link>
          {session?.user?.id ? (
            <Link href="/dashboard">Dashboard</Link>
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
              {Icon ? (
                <Icon size={22} weight={view === key ? "fill" : "regular"} />
              ) : (
                <MarkGithubIcon size={30} aria-hidden="true" />
              )}
              {label}
            </Link>
          ))}
        </nav>
        {view === "region" && (
          <LeaderboardFilter city={city} counts={board?.counts ?? {}} />
        )}
        <dl className="stand-totals">
          <div>
            <dt>{isGithub ? "GitHub users" : "Total users"}</dt>
            <dd>{isGithub ? (github ? format(github.total) : "—") : board ? format(board.users) : "—"}</dd>
          </div>
          <div>
            <dt>{isGithub ? "Shown" : "Total score"}</dt>
            <dd>
              {isGithub
                ? shownFrom
                  ? format(shownFrom) + "–" + format(shownTo)
                  : "—"
                : board
                  ? format(board.total)
                  : "—"}
            </dd>
          </div>
          <div>
            <dt>{isGithub ? "Page" : "Top score"}</dt>
            <dd>{isGithub ? format(page) : board ? format(best) : "—"}</dd>
          </div>
        </dl>
        {!isGithub && (range === "all" || range === "1-10") && (
          <Podium rows={all} />
        )}
        <section className="stand-table" aria-labelledby="stand-heading">
          <header className="stand-title">
            <h2 id="stand-heading" className="stand-heading">
              {isGithub && (
                <MarkGithubIcon size={30} aria-label="GitHub" />
              )}
              {title}
            </h2>
            {!isGithub && (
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
            )}
          </header>
          {isGithub ? (
            !github ? (
              <p role="status">GitHub rankings unavailable.</p>
            ) : !devs.length ? (
              <p role="status">No GitHub developers in this range.</p>
            ) : (
              <>
                <div className="stand-row stand-columns" aria-hidden="true">
                  <span>Rank</span>
                  <span>Developer</span>
                  <span>Followers</span>
                </div>
                <ol>
                  {devs.map((dev) => (
                    <li key={dev.login}>
                      <a
                        className="stand-row"
                        href={dev.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span className="stand-index" data-rank={dev.rank}>
                          #{dev.rank}
                        </span>
                        <span className="stand-avatar" aria-hidden="true">
                          {dev.avatar ? (
                            <Image src={dev.avatar} alt="" width={40} height={40} sizes="40px" />
                          ) : (
                            Array.from(dev.name)[0]?.toUpperCase()
                          )}
                        </span>
                        <span className="rc-member">
                          <strong className="rc-member-name">{dev.name}</strong>
                          <span className="rc-member-handle">
                            @{dev.login} · {dev.location}
                            {dev.repos !== null
                              ? " · " + format(dev.repos) + " repos"
                              : ""}
                          </span>
                        </span>
                        <span className="stand-points">
                          {dev.followers === null ? "—" : format(dev.followers)}
                          <span className="sr-only"> followers</span>
                          {bestFollowers > 0 && dev.followers !== null && (
                            <span className="stand-track" aria-hidden="true">
                              <i
                                style={{
                                  width:
                                    (dev.followers / bestFollowers) * 100 + "%",
                                }}
                              />
                            </span>
                          )}
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </>
            )
          ) : !board ? (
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
          {pagination}
        </section>
        <details className="stand-rules">
          <summary>How rankings work</summary>
          <p>
            Each graded mission adds 50 points once, up to 100 per lesson. Equal
            scores share a rank. Your first graded mission earns your first
            rank.
          </p>
          <p>
            Top Dev uses the public GitHub API. Cambodia developers, ranked
            by followers. Top rank is global GitHub developers, ranked by
            followers. Both show 30 users per page. Use Previous and Next
            for more users.
          </p>
          <p>
            RienCode includes public learners who share their scores. League includes
            Cambodia league members. Region adds up the scores of members who
            share their region. Choose a province or the capital to see local ranks.
          </p>
        </details>
      </main>
    </div>
  );
}
