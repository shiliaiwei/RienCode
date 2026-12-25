import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  CaretLeft,
  CaretRight,
  GithubLogo,
  MapPin,
  Trophy,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { auth } from "@/auth";
import LiveRefresh from "@/components/LiveRefresh";
import LeaderboardFilter from "@/components/LeaderboardFilter";
import MemberIdentity from "@/components/MemberIdentity";
import GithubBoard from "@/components/GithubBoard";
import { readRankings, type Standing } from "@/lib/ranking-query";
import {
  githubSortLabels as sortLabels,
  githubSorts,
  rankingFilters,
  rankingLink,
  rankingPerPage,
  type RankingParams,
} from "@/lib/rankings";
import "./standings.css";

export const metadata: Metadata = {
  title: "Leaderboard | RienCode",
  description:
    "RienCode learner rankings, League city by province in Cambodia, Top KH GitHub developers, and Top global GitHub developers.",
};
export const dynamic = "force-dynamic";
export const revalidate = 0;

const views = [
  ["top", "RienCode", Trophy],
  ["league", "League city", UsersThree],
  ["github", "Top KH", GithubLogo],
  ["global", "Top global", GithubLogo],
] as const;
const format = (value: number) => value.toLocaleString("en-US");
const destination = (item: Standing) =>
  item.username
    ? "/" + encodeURIComponent(item.username)
    : rankingLink("league", item.name);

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


export default async function Page({
  searchParams,
}: {
  searchParams: Promise<RankingParams>;
}) {
  const filters = rankingFilters(await searchParams);
  const { view, city, page, sort } = filters;
  const isGithub = view === "github" || view === "global";
  const [board, session] = await Promise.all([
    isGithub
      ? Promise.resolve(null)
      : readRankings(filters).catch(() => null),
    auth().catch(() => null),
  ]);
  const all = board?.rows ?? [];
  const visible = all;
  const title =
    view === "global"
      ? "Top global"
      : view === "github"
        ? "Top KH"
        : view === "top"
          ? "RienCode rank"
          : city
            ? city + " league"
            : "League city";
  const best = all[0]?.score ?? 0;
  const shownCount = visible.length;
  const shownFrom = shownCount ? (page - 1) * rankingPerPage + 1 : 0;
  const shownTo = shownFrom ? shownFrom + shownCount - 1 : 0;
  const hasNext = board?.hasNext;
  // Every rank view paginates 10 users at a time.
  const pagination = (hasNext || page > 1) && (
    <nav className="stand-pagination" aria-label="Rank pages">
      {page > 1 ? (
        <Link
          href={rankingLink(view, city, page - 1, sort)}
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
      {hasNext ? (
        <Link
          href={rankingLink(view, city, page + 1, sort)}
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
      {isGithub && (
        <link rel="preconnect" href="https://avatars.githubusercontent.com" />
      )}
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
              {Icon && (
                <Icon size={36} weight={view === key ? "fill" : "regular"} />
              )}
              {label}
            </Link>
          ))}
        </nav>
        {view === "league" && (
          <div className="stand-league-tools">
            <LeaderboardFilter city={city} counts={board?.counts ?? {}} />
            <Link
              className="stand-join-league"
              href={
                session?.user?.id
                  ? "/settings"
                  : "/login?callbackUrl=%2Fsettings"
              }
            >
              <UsersThree size={24} weight="fill" aria-hidden="true" />
              Join league by province
            </Link>
          </div>
        )}
        {isGithub && (
          <nav className="stand-sort" aria-label="GitHub rank filter">
            {githubSorts.map((key) => (
              <Link
                key={key}
                href={rankingLink(view, "", 1, key)}
                scroll={false}
                aria-current={sort === key ? "page" : undefined}
              >
                {sortLabels[key]}
              </Link>
            ))}
          </nav>
        )}
        {isGithub ? (
          <GithubBoard view={view} page={page} sort={sort} title={title} />
        ) : (
          <>
        <dl className="stand-totals">
          <div>
            <dt>Total users</dt>
            <dd>{board ? format(board.users) : "—"}</dd>
          </div>
          <div>
            <dt>Shown</dt>
            <dd>
              {shownFrom ? format(shownFrom) + "–" + format(shownTo) : "—"}
            </dd>
          </div>
          <div>
            <dt>Page</dt>
            <dd>{format(page)}</dd>
          </div>
        </dl>
        <section className="stand-table" aria-labelledby="stand-heading">
          <header className="stand-title">
            <h2 id="stand-heading" className="stand-heading">
              {title}
            </h2>
          </header>
          {!board ? (
            <p role="status">Rankings unavailable.</p>
          ) : !visible.length ? (
            <p role="status">
              {page > 1
                ? "No entries on this page."
                : view === "league"
                  ? "No league members yet. Join league by province in Settings."
                  : "No ranked scores yet."}
            </p>
          ) : (
            <>
              <div className="stand-row stand-columns" aria-hidden="true">
                <span>Rank</span>
                <span>{view === "league" && !city ? "City" : "Learner"}</span>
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
          </>
        )}
        <details className="stand-rules">
          <summary>How rankings work</summary>
          <p>
            Each graded mission adds 50 points once, up to 100 per lesson. Equal
            scores share a rank. Your first graded mission earns your first
            rank.
          </p>
          <p>
            Top KH uses the public GitHub API for Cambodia developers. Top
            global is worldwide. Filter by followers, contributions, stars,
            repos, following, forks or gists. Followers and repos rank the
            full GitHub search. Stars and forks count owned public repos
            and contributions count the last year; those and following and
            gists sort each page of 10. Every rank shows 10 users per
            page. Your last GitHub board is saved on this device and shown
            instantly, then updated on every visit.
          </p>
          <p>
            RienCode includes public learners who share their scores.
            League city: join league by province in Settings. All
            Cambodia adds up province scores of members who share their
            city; choose a province or the capital to see its league
            members by alias.
          </p>
        </details>
      </main>
    </div>
  );
}
