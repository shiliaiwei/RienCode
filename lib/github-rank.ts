export type GithubDev = {
  rank: number;
  login: string;
  name: string;
  avatar: string;
  url: string;
  location: string;
  followers: number | null;
  repos: number | null;
};
export type GithubBoard = { total: number; rows: GithubDev[] };

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "RienCode",
  "X-GitHub-Api-Version": "2022-11-28",
};
// Public GitHub data only. Search is already sorted by followers; detail
// calls add the follower count GitHub search omits. Six-hour cache keeps
// the leaderboard fast and inside the unauthenticated API rate limit.
const cached = { next: { revalidate: 21600 } } as const;

async function githubJson(url: string) {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(5000),
    ...cached,
  });
  if (!response.ok) throw new Error("GitHub " + response.status);
  return response.json() as Promise<Record<string, unknown>>;
}

export async function readGithubDevs(
  region: string,
  global = false,
): Promise<GithubBoard> {
  const place = global ? "Global" : region || "Cambodia";
  const query = global ? "type:user followers:>0" : `location:"${place}" type:user`;
  const search = await githubJson(
    "https://api.github.com/search/users?" +
      new URLSearchParams({
        q: query,
        sort: "followers",
        order: "desc",
        per_page: "30",
      }),
  );
  const items = Array.isArray(search.items) ? search.items : [];
  const rows = await Promise.all(
    items.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const login = (item as { login?: unknown }).login;
      return typeof login === "string" && /^[A-Za-z0-9-]{1,39}$/.test(login)
        ? [login]
        : [];
    }).map(async (login) => {
      const detail = await githubJson(
        "https://api.github.com/users/" + encodeURIComponent(login),
      ).catch(() => null);
      const text = (key: string) =>
        detail && typeof detail[key] === "string" ? detail[key] : "";
      const number = (key: string) =>
        detail && typeof detail[key] === "number" ? detail[key] : null;
      return {
        rank: 0,
        login,
        name: text("name") || login,
        avatar: text("avatar_url") ? text("avatar_url") + "&s=80" : "",
        url: "https://github.com/" + encodeURIComponent(login),
        location: text("location") || place,
        followers: number("followers"),
        repos: number("public_repos"),
      } satisfies GithubDev;
    }),
  );
  rows.sort((a, b) => (b.followers ?? -1) - (a.followers ?? -1));
  rows.forEach((row, index) => {
    row.rank =
      index && row.followers === rows[index - 1].followers
        ? rows[index - 1].rank
        : index + 1;
  });
  return {
    total: typeof search.total_count === "number" ? search.total_count : rows.length,
    rows,
  };
}
