import { provinces, provinceOf } from "./league";

export type RankingView = "top" | "region" | "github" | "global";
export const githubSorts = [
  "followers",
  "contributions",
  "stars",
  "repos",
] as const;
export type GithubSort = (typeof githubSorts)[number];
export const rankingPerPage = 15;
export type RankingFilters = {
  view: RankingView;
  city: string;
  page: number;
  sort: GithubSort;
};
export type RankingParams = Partial<
  Record<keyof RankingFilters, string | string[]>
>;

export function rankingFilters(params: RankingParams): RankingFilters {
  const region = typeof params.city === "string" ? provinceOf(params.city) : "";
  const city = provinces.includes(region) ? region : "";
  // Keep old links such as /leaderboard?city=Kep working.
  // League tab removed 2026-12-25: old league links land on RienCode rank.
  const view =
    params.view === "github"
        ? "github"
        : params.view === "global"
          ? "global"
          : params.view === "region" || (!params.view && city)
            ? "region"
            : "top";
  // Every rank view shows 15 users per page: Previous and Next keep
  // going while another page of users exists.
  const rawPage = typeof params.page === "string" ? params.page : "";
  const parsed = /^[1-9]\d*$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(parsed) ? parsed : 1;
  const sort =
    githubSorts.find((item) => item === params.sort) ?? "followers";
  return {
    view,
    city: view === "region" ? city : "",
    page,
    sort: view === "github" || view === "global" ? sort : "followers",
  };
}

export function rankingLink(
  view: RankingView,
  city = "",
  page = 1,
  sort: GithubSort = "followers",
) {
  const params = new URLSearchParams();
  if (view !== "top") params.set("view", view);
  if (view === "region" && city) params.set("city", city);
  if ((view === "github" || view === "global") && sort !== "followers")
    params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  return params.size ? "/leaderboard?" + params.toString() : "/leaderboard";
}
