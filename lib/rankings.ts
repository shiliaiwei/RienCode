import { cities } from "./league";

export type RankingView = "top" | "region" | "league";
export const bands = ["all", "1-10", "11-50", "51-100"] as const;
export type Band = (typeof bands)[number];
export type RankingFilters = { view: RankingView; city: string; range: Band };
export type RankingParams = Partial<
  Record<keyof RankingFilters, string | string[]>
>;

export function rankingFilters(params: RankingParams): RankingFilters {
  const city =
    typeof params.city === "string" && cities.includes(params.city)
      ? params.city
      : "";
  // Keep old links such as /leaderboard?city=Kep working.
  const view =
    params.view === "league"
      ? "league"
      : params.view === "region" || (!params.view && city)
        ? "region"
        : "top";
  const range = bands.find((item) => item === params.range) ?? "all";
  return { view, city: view === "region" ? city : "", range };
}

export function rankingLink(view: RankingView, city = "", range: Band = "all") {
  const params = new URLSearchParams();
  if (view !== "top") params.set("view", view);
  if (view === "region" && city) params.set("city", city);
  if (range !== "all") params.set("range", range);
  return params.size ? "/leaderboard?" + params.toString() : "/leaderboard";
}

export function inBand(rank: number | null, band: Band) {
  if (band === "all") return true;
  if (rank === null) return false;
  const [start, end] = band.split("-").map(Number);
  return rank >= start && rank <= end;
}
