import { readGithubDevs } from "@/lib/github-rank";
import { rankingFilters } from "@/lib/rankings";

// Public GitHub rank data for the leaderboard client: it paints the
// local saved copy instantly, then revalidates here on every visit.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const { view, page, sort } = rankingFilters({
    view: params.get("view") ?? undefined,
    sort: params.get("sort") ?? undefined,
    page: params.get("page") ?? undefined,
  });
  if (view !== "github" && view !== "global")
    return Response.json({ error: "view" }, { status: 400 });
  try {
    const board = await readGithubDevs("", view === "global", page, sort);
    return Response.json(board, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "github" }, { status: 502 });
  }
}
