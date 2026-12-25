import { provinces, provinceOf } from "./league";

export type RankingView = "top" | "region" | "league" | "github" | "global";
export const bands = ["all", "1-10", "11-50", "51-100"] as const;
export type Band = (typeof bands)[number];
export type RankingFilters = {
  view: RankingView;
  city: string;
  range: Band;
  page: number;
};
export type RankingParams = Partial<
  Record<keyof RankingFilters, string | string[]>
>;

export function rankingFilters(params: RankingParams): RankingFilters {
  const region = typeof params.city === "string" ? provinceOf(params.city) : "";
  const city = provinces.includes(region) ? region : "";
  // Keep old links such as /leaderboard?city=Kep working.
  const view =
    params.view === "league"
      ? "league"
      : params.view === "github"
        ? "github"
        : params.view === "global"
          ? "global"
          : params.view === "region" || (!params.view && city)
            ? "region"
            : "top";
  const range = bands.find((item) => item === params.range) ?? "all";
  // GitHub ranks paginate 30 at a time with no app page cap: Previous and
  // Next keep going while GitHub returns another full page of users.
  const rawPage = typeof params.page === "string" ? params.page : "";
  const parsed = /^[1-9]\d*$/.test(rawPage) ? Number(rawPage) : 1;
  const page =
    (view === "github" || view === "global") && Number.isSafeInteger(parsed)
      ? parsed
      : 1;
  return {
    view,
    city: view === "region" || view === "github" ? city : "",
    range,
    page,
  };
}

export function rankingLink(
  view: RankingView,
  city = "",
  range: Band = "all",
  page = 1,
) {
  const params = new URLSearchParams();
  if (view !== "top") params.set("view", view);
  if ((view === "region" || view === "github") && city) params.set("city", city);
  if (range !== "all") params.set("range", range);
  if ((view === "github" || view === "global") && page > 1) {
    params.set("page", String(page));
  }
  return params.size ? "/leaderboard?" + params.toString() : "/leaderboard";
}

export function inBand(rank: number | null, band: Band) {
  if (band === "all") return true;
  if (rank === null) return false;
  const [start, end] = band.split("-").map(Number);
  return rank >= start && rank <= end;
}
