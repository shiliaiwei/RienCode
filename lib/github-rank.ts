import { rankingPerPage, type GithubSort } from "./rankings";

export type GithubDev = {
  rank: number;
  login: string;
  name: string;
  avatar: string;
  url: string;
  location: string;
  followers: number | null;
  repos: number | null;
  stars: number | null;
  contributions: number | null;
};
export function githubMetric(dev: GithubDev, sort: GithubSort) {
  return sort === "repos"
    ? dev.repos
    : sort === "stars"
      ? dev.stars
      : sort === "contributions"
        ? dev.contributions
        : dev.followers;
}
export type GithubBoard = {
  total: number;
  rows: GithubDev[];
  page: number;
  perPage: number;
  hasNext: boolean;
};
// One page of 15 GitHub users at a time, no app page cap.
export const githubPerPage = rankingPerPage;
// GitHub Search only serves its first 1000 matches, so Next stops at the
// last page GitHub can return instead of linking to a page that errors.
const githubSearchLimit = 1000;

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "RienCode",
  "X-GitHub-Api-Version": "2022-11-28",
};
// Public GitHub data only. Search is already sorted by followers; detail
// calls add the follower count GitHub search omits. Six-hour cache keeps
// the leaderboard fast and inside the unauthenticated API rate limit.
const cached = { next: { revalidate: 21600 } } as const;

async function githubStars(login: string): Promise<number | null> {
  // Sum stars on owned public repos, up to 300 repos. Cached six hours.
  let stars = 0;
  for (let page = 1; page <= 3; page++) {
    const repos = await githubJson(
      "https://api.github.com/users/" +
        encodeURIComponent(login) +
        "/repos?per_page=100&type=owner&page=" +
        page,
    ).catch(() => null);
    if (!Array.isArray(repos)) return page === 1 ? null : stars;
    for (const repo of repos) {
      const value = (repo as { stargazers_count?: unknown })
        .stargazers_count;
      if (typeof value === "number") stars += value;
    }
    if (repos.length < 100) break;
  }
  return stars;
}

async function githubContributions(login: string): Promise<number | null> {
  // Public contribution calendar total for the last year. Cached six hours.
  try {
    const response = await fetch(
      "https://github.com/users/" + encodeURIComponent(login) + "/contributions",
      {
        headers: { "User-Agent": "RienCode" },
        signal: AbortSignal.timeout(5000),
        ...cached,
      },
    );
    if (!response.ok) return null;
    const match = (await response.text()).match(
      /([\d,]+)\s*contributions\s*in the last year/,
    );
    return match ? Number(match[1].replaceAll(",", "")) : null;
  } catch {
    return null;
  }
}

async function githubJson(url: string) {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(5000),
    ...cached,
  });
  if (!response.ok) throw new Error("GitHub " + response.status);
  return response.json() as Promise<Record<string, unknown> & unknown[]>;
}

export async function readGithubDevs(
  region: string,
  global = false,
  page = 1,
  sort: GithubSort = "followers",
): Promise<GithubBoard> {
  const place = global ? "Global" : region || "Cambodia";
  const query = global ? "type:user followers:>0" : `location:"${place}" type:user`;
  const search = await githubJson(
    "https://api.github.com/search/users?" +
      new URLSearchParams({
        q: query,
        // GitHub search sorts by followers or repositories. Stars and
        // contributions sort each page of the follower ranking below.
        sort: sort === "repos" ? "repositories" : "followers",
        order: "desc",
        per_page: String(githubPerPage),
        page: String(page),
      }),
  );
  const items = Array.isArray(search.items) ? search.items : [];
  const rows = await Promise.all(
    items.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const { login, avatar_url } = item as {
        login?: unknown;
        avatar_url?: unknown;
      };
      return typeof login === "string" && /^[A-Za-z0-9-]{1,39}$/.test(login)
        ? [
            {
              login,
              avatar:
                typeof avatar_url === "string" &&
                avatar_url.startsWith("https://avatars.githubusercontent.com/")
                  ? avatar_url + "&s=80"
                  : "",
            },
          ]
        : [];
    }).map(async ({ login, avatar }) => {
      const detail = await githubJson(
        "https://api.github.com/users/" + encodeURIComponent(login),
      ).catch(() => null);
      const text = (key: string) =>
        detail && typeof detail[key] === "string" ? detail[key] : "";
      const number = (key: string) =>
        detail && typeof detail[key] === "number" ? detail[key] : null;
      const [stars, contributions] = await Promise.all([
        sort === "stars" ? githubStars(login) : null,
        sort === "contributions" ? githubContributions(login) : null,
      ]);
      return {
        rank: 0,
        login,
        name: text("name") || login,
        avatar:
          avatar ||
          (text("avatar_url") ? text("avatar_url") + "&s=80" : ""),
        url: "https://github.com/" + encodeURIComponent(login),
        location: text("location") || place,
        followers: number("followers"),
        repos: number("public_repos"),
        stars,
        contributions,
      } satisfies GithubDev;
    }),
  );
  rows.sort(
    (a, b) =>
      (githubMetric(b, sort) ?? -1) - (githubMetric(a, sort) ?? -1),
  );
  // Ranks continue across pages: page 2 starts at 16, page 3 at 31, and so
  // on for as many pages as GitHub returns users for.
  const offset = (page - 1) * githubPerPage;
  rows.forEach((row, index) => {
    row.rank =
      index &&
      githubMetric(row, sort) === githubMetric(rows[index - 1], sort)
        ? rows[index - 1].rank
        : offset + index + 1;
  });
  const total =
    typeof search.total_count === "number" ? search.total_count : rows.length;
  return {
    total,
    rows,
    page,
    perPage: githubPerPage,
    hasNext:
      rows.length > 0 &&
      page * githubPerPage < Math.min(total, githubSearchLimit),
  };
}
