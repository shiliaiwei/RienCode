import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { displayName, validUsername } from "../lib/identity";
import { privacyChanges, readPrivacy } from "../lib/privacy";
import { standingsQuery } from "../lib/ranking-query";
import { readGithubDevs } from "../lib/github-rank";
import {
  rankingFilters,
  rankingLink,
  rankingPerPage,
  type RankingParams,
} from "../lib/rankings";

assert.equal(validUsername("DaShBoArD"), false);
assert.equal(validUsername("rc_student-1"), true);
assert.equal(displayName("email@example.org", "student"), "student");
assert.equal(displayName("  យី សុខា  ", "student"), "យី សុខា");
assert.equal(readPrivacy({}).showInRankings, false);
const saved = readPrivacy({ isPublic: true, showInRankings: true });
assert.deepEqual(privacyChanges(saved, { ...saved, dashboardProgress: true }), {
  dashboardProgress: true,
});
assert.deepEqual(rankingFilters({}), {
  view: "top",
  city: "",
  page: 1,
  sort: "followers",
});
assert.equal(rankingLink("top"), "/leaderboard");
assert.deepEqual(rankingFilters({ city: "Kep" }), {
  view: "league",
  city: "Kep",
  page: 1,
  sort: "followers",
});
// League city replaces Top city: old region links land on League city.
assert.equal(rankingFilters({ view: "league" }).view, "league");
assert.equal(rankingFilters({ view: "region" }).view, "league");
assert.equal(rankingFilters({ view: "league", city: "unknown" }).city, "");
assert.equal(
  rankingLink("league", "Siem Reap", 2),
  "/leaderboard?view=league&city=Siem+Reap&page=2",
);
assert.deepEqual(rankingFilters({ view: "github" }), {
  view: "github",
  city: "",
  page: 1,
  sort: "followers",
});
assert.equal(rankingLink("github"), "/leaderboard?view=github");
assert.deepEqual(rankingFilters({ view: "global", sort: "stars" }), {
  view: "global",
  city: "",
  page: 1,
  sort: "stars",
});
assert.equal(rankingFilters({ view: "global", sort: "bogus" }).sort, "followers");
assert.equal(rankingFilters({ view: "top", sort: "stars" }).sort, "followers");
assert.equal(
  rankingLink("github", "", 2, "contributions"),
  "/leaderboard?view=github&sort=contributions&page=2",
);
assert.equal(
  rankingLink("global", "", 1, "repos"),
  "/leaderboard?view=global&sort=repos",
);
assert.equal(rankingLink("global"), "/leaderboard?view=global");
// Every rank paginates 10 at a time, no page cap.
assert.equal(rankingFilters({ view: "github", page: "2" }).page, 2);
assert.equal(rankingFilters({ view: "global", page: "99" }).page, 99);
assert.equal(rankingFilters({ view: "global", page: "0" }).page, 1);
assert.equal(rankingFilters({ view: "global", page: "-3" }).page, 1);
assert.equal(rankingFilters({ view: "global", page: "next" }).page, 1);
assert.equal(rankingFilters({ view: "top", page: "2" }).page, 2);
assert.equal(rankingFilters({ view: "league", page: "3" }).page, 3);
assert.equal(rankingPerPage, 10);
assert.equal(
  rankingLink("github", "", 2),
  "/leaderboard?view=github&page=2",
);
assert.equal(
  rankingLink("global", "", 3),
  "/leaderboard?view=global&page=3",
);
assert.equal(rankingLink("global", "", 1), "/leaderboard?view=global");

async function rankings() {
  // Run the actual migration and ranking SQL in disposable local PostgreSQL.
  const client = new PGlite();
  try {
    const database = drizzle(client);
    const query = async (params: RankingParams = {}) =>
      (await database.execute(standingsQuery(rankingFilters(params)))).rows;
    for (const file of readdirSync("drizzle")
      .filter((f) => f.endsWith(".sql"))
      .sort()) {
      if (file === "0007_ranking_visibility.sql") {
        await client.exec(`
          INSERT INTO "user" (id, username, "isPublic", "leagueAlias", "leagueCity") VALUES
          ('a', 'alpha', true, 'A Team', 'Kep'),
          ('b', 'bravo', true, 'B Team', 'Kep'),
          ('c', 'charlie', false, 'Private', 'Kep');`);
      }
      await client.exec(readFileSync("drizzle/" + file, "utf8"));
    }
    const initial = await query();
    assert.deepEqual(
      initial.map((r) => r.username),
      ["alpha", "bravo"],
    );
    assert.deepEqual(await query({ view: "league" }), []);
    await client.exec(`
      INSERT INTO "user" (id, username, "isPublic", "showInRankings", xp) VALUES
      ('d','delta',true,true,10000), ('e','echo',true,true,20000);
      INSERT INTO "user" (id, username, "isPublic") VALUES ('f','foxtrot',true);
      UPDATE "user" SET "showRegion"=true WHERE id IN ('a','c');
      UPDATE "user" SET "showInRankings"=true WHERE id='c';
      INSERT INTO progress(id,"userId","lessonId",score,steps,completed) VALUES
      ('1','a','html-valley-page',100,2,true), ('2','b','html-valley-page',100,2,true),
      ('3','c','html-valley-page',100,2,true), ('4','d','html-valley-page',50,1,false),
      ('5','e','old-lesson',100,2,true), ('6','e','html-valley-page',500,2,true),
      ('7','e','html-path-2',100,1,false), ('8','f','html-valley-page',100,2,true);`);
    const top = await query();
    assert.deepEqual(
      top.map((r) => [r.username, r.rank, Number(r.score)]),
      [
        ["alpha", 1, 100],
        ["bravo", 1, 100],
        ["delta", 3, 50],
        ["echo", null, 0],
      ],
    );
    assert.equal(Number(top[0].total), 250);
    assert.equal(top[0].users, 4);
    // League city province list: enrolled league members by alias.
    assert.deepEqual(
      (await query({ city: "Kep" })).map((r) => [r.username, r.name]),
      [
        ["alpha", "A Team"],
        ["bravo", "B Team"],
      ],
    );
    await client.exec(`UPDATE "user" SET "showRegion"=true WHERE id='b';`);
    const regions = await query({ view: "league" });
    assert.deepEqual(
      regions.map((r) => [r.name, r.username, r.members, Number(r.score)]),
      [["Kep", null, 2, 200]],
    );
    await client.exec(`UPDATE "user" SET "leagueCity"='Poipet' WHERE id='a';
      UPDATE "user" SET "leagueCity"='Banteay Meanchey' WHERE id='b';`);
    assert.deepEqual(
      (await query({ view: "league" })).map((r) => [r.name, r.members]),
      [["Banteay Meanchey", 2]],
    );
    assert.equal((await query({ city: "Poipet" })).length, 2);
    assert.equal((await query({ city: "Banteay Meanchey" })).length, 2);
    await client.exec(
      `UPDATE "user" SET "leagueCity"='Kep' WHERE id IN ('a','b');`,
    );
    await client.exec(`UPDATE "user" SET "showInRankings"=false WHERE id='a';`);
    assert.deepEqual(
      (await query({ city: "Kep" })).map((r) => r.username),
      ["bravo"],
    );
    await client.exec(`
      INSERT INTO "user" (id,username,"isPublic","showInRankings")
        SELECT 'u'||n, 'user'||n, true, true FROM generate_series(1,101) n;
      INSERT INTO progress(id,"userId","lessonId",score,steps,completed)
        SELECT 'p'||n,'u'||n,'html-valley-page',50,1,false FROM generate_series(1,101) n;`);
    const large = await query();
    assert.equal(large.length, 10);
    assert.equal(large[0].users, 104);
    assert.equal(Number(large[0].total), 5200);
    assert.equal(large[0].entries, 104);
    const largePage2 = await query({ page: "2" });
    assert.equal(largePage2.length, 10);
    assert.notEqual(largePage2[0].username, large[0].username);
  } finally {
    await client.close();
  }
}
async function githubPages() {
  const urls: string[] = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    urls.push(url);
    if (url.includes("/contributions")) {
      const n = Number(url.split("dev")[1].split("/")[0]);
      return new Response(
        "<h2>" + (n * 10).toLocaleString("en-US") +
          " contributions in the last year</h2>",
        { status: 200 },
      );
    }
    const body = url.includes("/search/users")
      ? {
          total_count: 4848,
          items: Array.from({ length: 10 }, (_, i) => ({
            login: "dev" + i,
            avatar_url: "https://avatars.githubusercontent.com/u/" + i + "?v=4",
          })),
        }
      : url.includes("/repos?")
        ? [
            {
              stargazers_count:
                Number(url.split("dev")[1].split("/")[0]) * 5,
              forks_count: Number(url.split("dev")[1].split("/")[0]) * 2,
            },
          ]
        : {
            name: "Dev",
            avatar_url: "https://avatars.githubusercontent.com/u/1?v=4",
            location: "Cambodia",
            followers: 100 - Number(url.split("dev")[1]),
            public_repos: Number(url.split("dev")[1]),
            following: Number(url.split("dev")[1]) * 3,
            public_gists: Number(url.split("dev")[1]) * 4,
          };
    return new Response(JSON.stringify(body), { status: 200 });
  }) as typeof fetch;
  try {
    const page2 = await readGithubDevs("", false, 2);
    assert.equal(page2.perPage, 10);
    assert.equal(page2.rows.length, 10);
    assert.equal(page2.rows[0].rank, 11);
    assert.equal(page2.rows[9].rank, 20);
    assert.equal(page2.hasNext, true);
    assert.ok(urls[0].includes("per_page=10"));
    assert.ok(urls[0].includes("page=2"));
    const globalPage3 = await readGithubDevs("", true, 3);
    assert.equal(globalPage3.rows[0].rank, 21);
    assert.equal(globalPage3.hasNext, true);
    // GitHub Search serves only its first 1000 matches: page 100 is last.
    const last = await readGithubDevs("", false, 100);
    assert.equal(last.hasNext, false);
    // Repos sort uses GitHub search sort; stars/contributions sort the page.
    urls.length = 0;
    const byRepos = await readGithubDevs("", true, 1, "repos");
    assert.ok(urls[0].includes("sort=repositories"));
    assert.equal(byRepos.rows[0].login, "dev9");
    assert.equal(byRepos.rows[0].repos, 9);
    const byStars = await readGithubDevs("", false, 1, "stars");
    assert.equal(byStars.rows[0].login, "dev9");
    assert.equal(byStars.rows[0].stars, 45);
    assert.equal(byStars.rows[0].rank, 1);
    const byContrib = await readGithubDevs("", true, 1, "contributions");
    assert.equal(byContrib.rows[0].login, "dev9");
    assert.equal(byContrib.rows[0].contributions, 90);
    assert.ok(byContrib.rows[0].avatar.endsWith("&s=80"));
    // More filters: following, forks and gists sort the page too.
    const byFollowing = await readGithubDevs("", false, 1, "following");
    assert.equal(byFollowing.rows[0].login, "dev9");
    assert.equal(byFollowing.rows[0].following, 27);
    const byForks = await readGithubDevs("", true, 1, "forks");
    assert.equal(byForks.rows[0].login, "dev9");
    assert.equal(byForks.rows[0].forks, 18);
    const byGists = await readGithubDevs("", false, 1, "gists");
    assert.equal(byGists.rows[0].login, "dev9");
    assert.equal(byGists.rows[0].gists, 36);
  } finally {
    globalThis.fetch = realFetch;
  }
}
githubPages()
  .then(rankings)
  .then(() => console.log("Ranking and privacy checks passed."));
