"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { githubMetric, type GithubBoard as Board } from "@/lib/github-rank";
import {
  githubSortLabels as sortLabels,
  rankingLink,
  rankingPerPage,
  type GithubSort,
} from "@/lib/rankings";

const format = (value: number) => value.toLocaleString("en-US");
// Local copy first, fresh data every visit: the saved board paints
// instantly with no layout jump, then the API answer replaces it and
// is saved for the next visit. No saved copy yet: skeleton rows with
// real rank numbers hold the exact row height while data loads.
export default function GithubBoard({
  view,
  page,
  sort,
  title,
}: {
  view: "github" | "global";
  page: number;
  sort: GithubSort;
  title: string;
}) {
  const [board, setBoard] = useState<Board | null>(null);
  const [failed, setFailed] = useState(false);
  const key = `riencode:github-rank:${view}:${sort}:${page}`;

  useEffect(() => {
    let live = true;
    try {
      const saved = localStorage.getItem(key);
      if (saved) setBoard(JSON.parse(saved) as Board);
    } catch {
      // Storage blocked: skeleton, then fresh data.
    }
    const params = new URLSearchParams({
      view,
      sort,
      page: String(page),
    });
    fetch("/api/leaderboard?" + params, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<Board>;
      })
      .then((fresh) => {
        if (!live) return;
        setBoard(fresh);
        setFailed(false);
        try {
          localStorage.setItem(key, JSON.stringify(fresh));
        } catch {
          // Storage full/blocked: fresh data still shows.
        }
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [key, view, sort, page]);

  const devs = board?.rows ?? [];
  const best = devs.length ? (githubMetric(devs[0], sort) ?? 0) : 0;
  const shownFrom = devs.length ? (page - 1) * rankingPerPage + 1 : 0;
  const shownTo = shownFrom ? shownFrom + devs.length - 1 : 0;
  const offset = (page - 1) * rankingPerPage;

  return (
    <>
      <dl className="stand-totals">
        <div>
          <dt>GitHub users</dt>
          <dd>{board ? format(board.total) : "—"}</dd>
        </div>
        <div>
          <dt>Shown</dt>
          <dd>{shownFrom ? format(shownFrom) + "–" + format(shownTo) : "—"}</dd>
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
        <div className="stand-row stand-columns" aria-hidden="true">
          <span>Rank</span>
          <span>Developer</span>
          <span>{sortLabels[sort]}</span>
        </div>
        {!board && failed ? (
          <p role="status">GitHub rankings unavailable.</p>
        ) : !board ? (
          <ol aria-label="Loading GitHub rankings">
            {Array.from({ length: rankingPerPage }, (_, index) => (
              <li key={index}>
                <div className="stand-row stand-skeleton" aria-hidden="true">
                  <span className="stand-index">#{offset + index + 1}</span>
                  <span className="stand-avatar stand-shimmer" />
                  <span className="rc-member">
                    <span className="stand-bar stand-bar-name stand-shimmer" />
                    <span className="stand-bar stand-bar-handle stand-shimmer" />
                  </span>
                  <span className="stand-points">
                    <span className="stand-bar stand-bar-points stand-shimmer" />
                  </span>
                </div>
              </li>
            ))}
          </ol>
        ) : !devs.length ? (
          <p role="status">No GitHub developers in this range.</p>
        ) : (
          <ol>
            {devs.map((dev, index) => (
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
                      <img
                        src={dev.avatar}
                        alt=""
                        width={40}
                        height={40}
                        loading={index < 10 ? "eager" : "lazy"}
                        decoding="async"
                        fetchPriority={index < 10 ? "high" : "low"}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      Array.from(dev.name)[0]?.toUpperCase()
                    )}
                  </span>
                  <span className="rc-member">
                    <strong className="rc-member-name">{dev.name}</strong>
                    <span className="rc-member-handle">
                      @{dev.login} · {dev.location}
                      {dev.followers !== null
                        ? " · " + format(dev.followers) + " followers"
                        : ""}
                      {dev.repos !== null
                        ? " · " + format(dev.repos) + " repos"
                        : ""}
                      {dev.stars !== null
                        ? " · " + format(dev.stars) + " stars"
                        : ""}
                      {dev.contributions !== null
                        ? " · " + format(dev.contributions) + " contributions"
                        : ""}
                      {dev.following !== null
                        ? " · " + format(dev.following) + " following"
                        : ""}
                      {dev.forks !== null
                        ? " · " + format(dev.forks) + " forks"
                        : ""}
                      {dev.gists !== null
                        ? " · " + format(dev.gists) + " gists"
                        : ""}
                    </span>
                  </span>
                  <span className="stand-points">
                    {githubMetric(dev, sort) === null
                      ? "—"
                      : format(githubMetric(dev, sort) as number)}
                    <span className="sr-only">
                      {" " + sortLabels[sort].toLowerCase()}
                    </span>
                    {best > 0 && githubMetric(dev, sort) !== null && (
                      <span className="stand-track" aria-hidden="true">
                        <i
                          style={{
                            width:
                              ((githubMetric(dev, sort) as number) / best) *
                                100 +
                              "%",
                          }}
                        />
                      </span>
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        )}
        {(board?.hasNext || page > 1) && (
          <nav className="stand-pagination" aria-label="Rank pages">
            {page > 1 ? (
              <Link
                href={rankingLink(view, "", page - 1, sort)}
                prefetch={false}
                rel="prev"
                scroll={false}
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
            {board?.hasNext ? (
              <Link
                href={rankingLink(view, "", page + 1, sort)}
                prefetch={false}
                rel="next"
                scroll={false}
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
        )}
      </section>
    </>
  );
}
