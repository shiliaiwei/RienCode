import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { sql } from "drizzle-orm";
import { assertSameOrigin, readJsonBody } from "../lib/security";
import { draftWriteQuery, draftLogQuery, missionAwardQuery } from "../lib/draft-write";
import { dailyAwardQuery, dailyDay, dailyDate, streakQuery, validDailyCode } from "../lib/daily";
import { gradeQuiz } from "../lib/quiz";
import { grade } from "../lib/assess";
import { signInPhoto } from "../lib/provider-photo";
import { attemptQuery } from "../lib/password";
import { makePreview } from "../lib/workspace";
import { timeCreditQuery } from "../lib/time-credit";
import { validUsername } from "../lib/identity";
import { claimLevelQuery, validClaim } from "../lib/level-claim";

function req(origin?: string, site?: string, referer?: string) {
  return new Request("https://riencode.eu.cc/api/progress", {
    method: "POST", headers: { host: "riencode.eu.cc", ...(origin ? { origin } : {}),
      ...(site ? { "sec-fetch-site": site } : {}), ...(referer ? { referer } : {}) }
  });
}
assert.equal(assertSameOrigin(req("https://riencode.eu.cc", "same-origin")), null);
assert.equal(assertSameOrigin(req(undefined, undefined, "https://riencode.eu.cc/learn")), null);
for (const origin of ["http://riencode.eu.cc", "https://riencode.eu.cc.evil.example", "https://evil.example", "null",
  "https://riencode.eu.cc:444", "https://user@riencode.eu.cc", "https://riencode.eu.cc/path"]) {
  assert.equal(assertSameOrigin(req(origin))?.status, 403, origin);
}
assert.equal(assertSameOrigin(req("https://riencode.eu.cc", "cross-site"))?.status, 403);
assert.equal(assertSameOrigin(req())?.status, 403);
assert.equal(validDailyCode(null), false);
assert.equal(validDailyCode("<h1>Goal</h1>"), false);
assert.equal(validDailyCode("<h1>Goal</h2><p>Learn</p>"), false);
assert.equal(validDailyCode("<h1>Goal</h1><p>Learn</p>"), true);
assert.equal(grade("html-valley-page", "<h1>Wrong</h2><p>Syntax</p>"), 0);
assert.equal(gradeQuiz([1, 0, 1, 1, 0]), 5);
assert.equal(gradeQuiz([1, 0, -1, 1, 0]), null);
assert.equal(gradeQuiz(["1", 0, 1, 1, 0]), null);
assert.equal(validUsername("legal"), false);
assert.equal(signInPhoto("github", {avatar_url:"https://avatars.githubusercontent.com.evil.example/a"}), null);
assert.equal(signInPhoto("google", {picture:"https://evil.example/a"}), null);
assert.ok(signInPhoto("google", {picture:"https://lh3.googleusercontent.com/a"}));
assert.equal(dailyDate(new Date("2026-12-23T17:00:00Z")), "2026-12-24");
assert.match(makePreview({html:"<p>Test</p>",css:"",javascript:"console.log(1)"}, "html", false), /script-src 'none'/);
assert.match(makePreview({html:"<p>Test</p>",css:"",javascript:"console.log(1)"}, "html", true), /default-src 'none'/);

async function test() {
  const json = new Request("https://riencode.eu.cc", {method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({x:"a".repeat(200)})});
  assert.equal(await readJsonBody(json, 50), null);
  const pg = new PGlite();
  try {
    for (const file of readdirSync("drizzle").filter(x=>x.endsWith(".sql")).sort())
      await pg.exec(readFileSync("drizzle/"+file, "utf8"));
    const database=drizzle(pg), execute=(q: ReturnType<typeof sql>) => database.execute(q);
    await pg.exec(`INSERT INTO "user" (id,email) VALUES ('a','a@example.test'),('b','b@example.test')`);
    assert.ok(validClaim({ owner: "a", level: 1 }, "a"));
    for (const invalid of [null, {}, { owner: "b", level: 1 }, { owner: "a", level: 0 },
      { owner: "a", level: 1.5 }, { owner: "a", level: "1" }, { owner: "a", level: 1, xp: 10 }]) {
      assert.equal(validClaim(invalid, "a"), false);
    }
    assert.equal((await execute(claimLevelQuery("a", 2))).rows.length, 0);
    const concurrent = await Promise.all([execute(claimLevelQuery("a", 1)), execute(claimLevelQuery("a", 1))]);
    assert.equal(concurrent.flatMap((r) => r.rows).length, 1);
    assert.deepEqual((await pg.query('SELECT xp,level,"claimedLevel" FROM "user" ORDER BY id')).rows, [
      { xp: 0, level: 1, claimedLevel: 1 }, { xp: 0, level: 1, claimedLevel: 0 },
    ]);
    const id="html-valley-page";
    const files={html:"<h1>A</h1>",css:"",javascript:""};
    const fresh=await execute(draftWriteQuery("a",id,0,"one",files,files.html,true));
    assert.equal(fresh.rows[0].draftRevision,1);
    await execute(draftLogQuery("a",id,"one","auto"));
    assert.equal((await execute(missionAwardQuery("a",id,"one",1,1))).rows.length,1);
    assert.equal((await execute(missionAwardQuery("a",id,"one",1,1))).rows.length,0);
    const second={...files,html:"<h1>A</h1><p>B</p>"};
    assert.equal((await execute(draftWriteQuery("a",id,0,"stale",second,second.html,true))).rows.length,0);
    await execute(draftLogQuery("a",id,"stale","auto"));
    assert.equal((await execute(missionAwardQuery("a",id,"stale",2,2))).rows.length,0);
    assert.equal((await execute(draftWriteQuery("a",id,1,"two",second,second.html,true))).rows[0].draftRevision,2);
    await execute(draftLogQuery("a",id,"two","auto"));
    assert.equal((await execute(missionAwardQuery("a",id,"two",2,2))).rows.length,1);
    assert.equal((await execute(missionAwardQuery("a",id,"two",2,2))).rows.length,0);
    assert.equal((await execute(draftWriteQuery("b",id,1,"cross",files,files.html,true))).rows.length,0);
    const saved=(await pg.query(`SELECT "savedCode","draftRevision","xpEarned",attempts FROM progress WHERE "userId"='a'`)).rows[0];
    assert.deepEqual(saved, {savedCode:second.html,draftRevision:2,xpEarned:15,attempts:2});
    assert.equal((await pg.query<{ n: number }>(`SELECT count(*)::int AS n FROM learning_activity WHERE action='auto'`)).rows[0].n,2);

    // Historical missed days never erase points and no duplicate day can add XP.
    await execute(sql`INSERT INTO daily_practice (id,"userId",day,completed,"xpEarned") VALUES
       ('old','a',(${dailyDay}-4)::text,true,5),('prev','a',(${dailyDay}-1)::text,true,5)`);
    assert.equal((await execute(sql`SELECT ${streakQuery("a")} AS streak`)).rows[0].streak,1);
    const awarded=await execute(dailyAwardQuery("a"));
    assert.equal(awarded.rows[0].streak,2);
    assert.equal(awarded.rows[0].xp,20);
    assert.equal((await execute(dailyAwardQuery("a"))).rows.length,0);
    assert.equal((await execute(sql`SELECT ${streakQuery("a")} AS streak`)).rows[0].streak,2);
    assert.equal((await execute(sql`SELECT ${streakQuery("a",sql`(${dailyDay}+2)`)} AS streak`)).rows[0].streak,0);
    assert.equal((await execute(sql`SELECT ${streakQuery("b")} AS streak`)).rows[0].streak,0);
    await pg.exec(`UPDATE progress SET "timedAt"='2026-12-24 00:00:00' WHERE "userId"='a';
      INSERT INTO learning_activity (id,"userId",target,action,"timedAt") VALUES ('site','a','/','visit','2026-12-24 00:00:00')`);
    const stamp = sql`TIMESTAMP '2026-12-24 00:00:15'`;
    assert.equal((await execute(timeCreditQuery("a",id,"practice",15,stamp))).rows[0].credit,15);
    assert.equal((await execute(timeCreditQuery("a","site","site",15,stamp))).rows[0].credit,0);
    assert.equal((await execute(timeCreditQuery("a","site","site",15,sql`TIMESTAMP '2026-12-24 00:00:20'`))).rows[0].credit,5);
    assert.equal((await execute(timeCreditQuery("b","site","site",15,stamp))).rows.length,0);
    await pg.exec(`UPDATE "user" SET xp = 899, level = 10 WHERE id = 'a'`);
    assert.equal((await execute(claimLevelQuery("a", 10))).rows.length, 0);
    await pg.exec(`UPDATE "user" SET xp = 900 WHERE id = 'a'`);
    assert.equal((await execute(claimLevelQuery("a", 9))).rows.length, 0);
    assert.deepEqual((await execute(claimLevelQuery("a", 10))).rows, [{ claimedLevel: 10 }]);
    await pg.exec(`UPDATE "user" SET xp = 1000, level = 11 WHERE id = 'a'`);
    assert.equal((await execute(claimLevelQuery("a", 10))).rows.length, 0);
    assert.deepEqual((await execute(claimLevelQuery("a", 11))).rows, [{ claimedLevel: 11 }]);
    assert.equal((await execute(claimLevelQuery("b", 11))).rows.length, 0);
    for(let i=1;i<=3;i++) assert.equal((await execute(attemptQuery("security-fixture"))).rows[0].attempts,i);
    console.log("Security: CSRF, input validation, daily and quiz rewards, draft conflicts, cross-user isolation, duplicate reward protection and rate counters passed.");
  } finally { await pg.close(); }
}
test().catch(error => { console.error(error); process.exitCode=1; });
