import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { displayName, validUsername } from "../lib/identity";
import { privacyChanges, readPrivacy } from "../lib/privacy";
import { standingsQuery } from "../lib/ranking-query";
import { readGithubDevs } from "../lib/github-rank";
import {
  inBand,
  rankingFilters,
  rankingLink,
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
  range: "all",
  page: 1,
});
assert.equal(rankingLink("top"), "/leaderboard");
assert.deepEqual(rankingFilters({ city: "Kep" }), {
  view: "region",
  city: "Kep",
  range: "all",
  page: 1,
});
assert.deepEqual(
  rankingFilters({ view: "league", city: "Kep", range: ["11-50"] }),
  {
    view: "league",
    city: "",
    range: "all",
    page: 1,
  },
);
assert.equal(rankingFilters({ view: "region", city: "unknown" }).city, "");
assert.equal(
  rankingLink("region", "Siem Reap", "11-50"),
  "/leaderboard?view=region&city=Siem+Reap&range=11-50",
);
assert.deepEqual(rankingFilters({ view: "github", city: "Siem Reap" }), {
  view: "github",
  city: "Siem Reap",
  range: "all",
  page: 1,
});
assert.equal(
  rankingLink("github", "Phnom Penh"),
  "/leaderboard?view=github&city=Phnom+Penh",
);
assert.deepEqual(rankingFilters({ view: "global" }), {
  view: "global",
  city: "",
  range: "all",
  page: 1,
});
assert.equal(rankingLink("global"), "/leaderboard?view=global");
// GitHub ranks paginate 30 at a time, both Cambodia and global, no page cap.
assert.equal(rankingFilters({ view: "github", page: "2" }).page, 2);
assert.equal(rankingFilters({ view: "global", page: "99" }).page, 99);
assert.equal(rankingFilters({ view: "global", page: "0" }).page, 1);
assert.equal(rankingFilters({ view: "global", page: "-3" }).page, 1);
assert.equal(rankingFilters({ view: "global", page: "next" }).page, 1);
assert.equal(rankingFilters({ view: "top", page: "2" }).page, 1);
assert.equal(
  rankingLink("github", "", "all", 2),
  "/leaderboard?view=github&page=2",
);
assert.equal(
  rankingLink("global", "", "all", 3),
  "/leaderboard?view=global&page=3",
);
assert.equal(rankingLink("global", "", "all", 1), "/leaderboard?view=global");
assert.equal(inBand(10, "1-10"), true);
assert.equal(inBand(11, "1-10"), false);
assert.equal(inBand(null, "1-10"), false);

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
    assert.deepEqual(await query({ view: "region" }), []);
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
    const league = await query({ view: "league" });
    assert.deepEqual(
      league.map((r) => r.name),
      ["A Team", "B Team"],
    );
    assert.deepEqual(
      (await query({ city: "Kep" })).map((r) => r.username),
      ["alpha"],
    );
    await client.exec(`UPDATE "user" SET "showRegion"=true WHERE id='b';`);
    const regions = await query({ view: "region" });
    assert.deepEqual(
      regions.map((r) => [r.name, r.username, r.members, Number(r.score)]),
      [["Kep", null, 2, 200]],
    );
    await client.exec(`UPDATE "user" SET "leagueCity"='Poipet' WHERE id='a';
      UPDATE "user" SET "leagueCity"='Banteay Meanchey' WHERE id='b';`);
    assert.deepEqual(
      (await query({ view: "region" })).map((r) => [r.name, r.members]),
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
    assert.equal(large.length, 100);
    assert.equal(large[0].users, 104);
    assert.equal(Number(large[0].total), 5200);
    assert.equal(large[99].rank, 2);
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
    const body = url.includes("/search/users")
      ? {
          total_count: 4848,
          items: Array.from({ length: 30 }, (_, i) => ({
            login: "dev" + i,
          })),
        }
      : {
          name: "Dev",
          avatar_url: "https://avatars.githubusercontent.com/u/1?v=4",
          location: "Cambodia",
          followers: 100 - Number(url.split("dev")[1]),
          public_repos: 1,
        };
    return new Response(JSON.stringify(body), { status: 200 });
  }) as typeof fetch;
  try {
    const page2 = await readGithubDevs("", false, 2);
    assert.equal(page2.perPage, 30);
    assert.equal(page2.rows.length, 30);
    assert.equal(page2.rows[0].rank, 31);
    assert.equal(page2.rows[29].rank, 60);
    assert.equal(page2.hasNext, true);
    assert.ok(urls[0].includes("per_page=30"));
    assert.ok(urls[0].includes("page=2"));
    const globalPage3 = await readGithubDevs("", true, 3);
    assert.equal(globalPage3.rows[0].rank, 61);
    assert.equal(globalPage3.hasNext, true);
    // GitHub Search serves only its first 1000 matches: page 34 is last.
    const last = await readGithubDevs("", false, 34);
    assert.equal(last.hasNext, false);
  } finally {
    globalThis.fetch = realFetch;
  }
}
githubPages()
  .then(rankings)
  .then(() => console.log("Ranking and privacy checks passed."));
