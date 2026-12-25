import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { displayName, validUsername } from "../lib/identity";
import { privacyChanges, readPrivacy } from "../lib/privacy";
import { standingsQuery } from "../lib/ranking-query";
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
});
assert.equal(rankingLink("top"), "/leaderboard");
assert.deepEqual(rankingFilters({ city: "Kep" }), {
  view: "region",
  city: "Kep",
  range: "all",
});
assert.deepEqual(
  rankingFilters({ view: "league", city: "Kep", range: ["11-50"] }),
  {
    view: "league",
    city: "",
    range: "all",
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
});
assert.equal(
  rankingLink("github", "Phnom Penh"),
  "/leaderboard?view=github&city=Phnom+Penh",
);
assert.deepEqual(rankingFilters({ view: "global" }), {
  view: "global",
  city: "",
  range: "all",
});
assert.equal(rankingLink("global"), "/leaderboard?view=global");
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
rankings().then(() => console.log("Ranking and privacy checks passed."));
