import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { eq } from "drizzle-orm";
import { users } from "../lib/db/schema";
import { universities, choices, validTags } from "../lib/profile-options";
import { provinces } from "../lib/league";
import { brandBlue, profileColor } from "../lib/profile-color";
import { publicProfileFields } from "../lib/profile-query";
import { planUpdate } from "../lib/settings-update";
import {
  avatars,
  defaults,
  theoryThemes,
  budget,
  charge,
  policies,
  type Group,
  type Usage,
} from "../lib/settings";
import {
  attemptQuery,
  changePasswordQuery,
  clearQuery,
  encodePassword,
  loginQuery,
  matchesPassword,
} from "../lib/password";
import { refundQuery } from "../lib/login-limit";
import { loginInput, policyVersion } from "../lib/login-policy";
import { readJsonBody } from "../lib/security";
import { signInPhoto } from "../lib/provider-photo";

async function test() {
  const now = Date.now();
  for (const group of Object.keys(policies) as Group[]) {
    let usage: Usage = {};
    const [limit, days] = policies[group];
    for (let i = 0; i < limit; i++) usage = charge(usage, group, now + i)!;
    const reset = now + days * 86400000;
    assert.equal(charge(usage, group, reset - 1), null);
    assert.equal(budget(group, usage, reset).left, limit);
    assert.equal(budget(group, usage, reset).last, now + limit - 1);
  }
  assert.equal(new Set(avatars.map((a) => a.src)).size, 36);
  for (const { src } of avatars)
    assert.equal(readFileSync("public" + src).toString("ascii", 8, 12), "WEBP");
  assert.equal(
    signInPhoto("unknown", { picture: "https://example.org" }),
    null,
  );
  assert.equal(signInPhoto("google", { picture: "data:invalid" }), null);
  const db = new PGlite();
  try {
    for (const migration of readdirSync("drizzle")
      .filter((f) => f.endsWith(".sql"))
      .sort()) {
      await db.exec(readFileSync("drizzle/" + migration, "utf8"));
    }
    const client = drizzle(db);
    const [me] = await client
      .insert(users)
      .values({
        id: "owner",
        email: "test@example.org",
        emailVerified: new Date(),
        username: "dev",
      })
      .returning();
    assert.equal(profileColor(me.preferences?.profileColor), brandBlue);
    const masks = readFileSync("components/profile-avatars.css", "utf8");
    for (const { src } of avatars) {
      assert.ok(masks.includes(`img[src="${src}"]`), src);
    }
    const colorChange = planUpdate(
      me,
      {
        preferences: { ...defaults, profileColor: "#00D5C8" },
      },
      now,
    )?.patch;
    assert.equal(colorChange?.preferences?.profileColor, "#00d5c8");
    assert.equal(colorChange?.isPublic, undefined);
    assert.equal(colorChange?.settingsUsage.preferences?.used, 1);
    const [colored] = await client
      .update(users)
      .set(colorChange!)
      .where(eq(users.id, me.id))
      .returning();
    assert.equal(colored.preferences?.profileColor, "#00d5c8");
    assert.equal(colored.isPublic, false);
    await db.exec(`INSERT INTO daily_practice (id, "userId", day, completed)
      VALUES ('practice', 'owner', (now() AT TIME ZONE 'Asia/Phnom_Penh')::date::text, true)`);
    const [card] = await client.select(publicProfileFields).from(users);
    assert.equal(card.profileColor, "#00d5c8");
    assert.equal(card.streak, 1);
    assert.equal("preferences" in card, false);
    assert.equal("email" in card, false);
    assert.equal("leagueSchool" in card, false);
    for (const isPublic of [true, false]) {
      for (const showCollection of [true, false]) {
        await client.update(users)
          .set({ claimedLevel: 1, isPublic, showCollection })
          .where(eq(users.id, me.id));
        const [visible] = await client.select(publicProfileFields).from(users);
        assert.equal(visible.claimedLevel, isPublic && showCollection ? 1 : 0);
      }
    }
    // A preferences edit from an older client must not reset the profile.
    const otherEdit = planUpdate(
      colored,
      {
        preferences: { ...defaults, profileColor: undefined, sound: false },
      },
      now,
    )?.patch;
    assert.equal(otherEdit?.preferences?.profileColor, "#00d5c8");
    for (const value of [
      false,
      null,
      ["#006fe8"],
      "#xyzxyz",
      "#94ac31",
      "#000000",
      "#123",
      "#123456ff",
      "red",
      "#123456;display:none",
    ]) {
      assert.equal(profileColor(value), brandBlue);
      assert.equal(
        planUpdate(
          me,
          {
            preferences: { ...defaults, profileColor: value },
          },
          now,
        ),
        null,
      );
    }
    for (const theoryTheme of theoryThemes) {
      const result = planUpdate(
        me,
        { preferences: { ...defaults, theoryTheme } },
        now,
      );
      assert.equal(result?.patch?.preferences?.theoryTheme, theoryTheme);
    }
    for (const invalid of [
      { preferences: { ...defaults, theoryTheme: "unknown" } },
      { username: "login" },
      { email: "new@example.org" },
      { xp: 1 },
      { claimedLevel: 10 },
      { image: "https://example.org/test" },
      { image: "provider" },
      { image: "/avatars/37.webp" },
      { image: "data:image/png;base64,AA==" },
      { providerImage: "https://example.org/test" },
      { isPublic: 1 },
      { name: "x@y" },
      { skills: "x".repeat(301) },
      { skills: "HTML, HTML" },
      { skills: "HTML, CSS, JavaScript, Python, Java, SQL" },
      { interests: "Python" },
      { location: "unknown" },
      { summary: "x".repeat(161) },
      { leagueSchool: "RUPP" },
      { league: { alias: "Dev", city: "Kep", school: "Fake College" } },
      { preferences: { lang: "en" } },
      { league: { alias: "test", school: "", city: "none" } },
      { username: "dev" },
    ]) {
      assert.equal(planUpdate(me, invalid, now), null);
    }
    assert.equal(new Set(provinces).size, 25);
    assert.equal(
      new Set(universities.map(([name]) => name)).size,
      universities.length,
    );
    for (const [leagueSchool] of universities) {
      const profile = planUpdate(
        me,
        {
          leagueSchool,
          summary: "x".repeat(160),
          location: "Kandal",
          skills: "CSS, HTML",
          interests: "Mobile apps",
        },
        now,
      )?.patch;
      assert.equal(profile?.leagueSchool, leagueSchool);
      assert.equal(profile?.leagueAlias, undefined);
    }
    for (const key of Object.keys(choices) as (keyof typeof choices)[]) {
      assert.ok(validTags(key, choices[key].slice(0, 5).join(", ")));
    }
    const old = {
      ...me,
      skills: "My old skill",
      summary: "x".repeat(500),
      leagueSchool: "Original school",
      leagueAlias: "Dev",
      leagueCity: "Ta Khmau",
    };
    const edit = planUpdate(
      old,
      { name: "Dev", league: { alias: "", city: "" } },
      now,
    )?.patch;
    assert.equal(edit?.leagueAlias, null);
    assert.equal(edit?.leagueSchool, undefined);
    assert.equal(edit?.summary, undefined);
    assert.equal(edit?.skills, undefined);
    for (const provider of ["google", "github"]) {
      const url =
        provider === "google"
          ? "https://lh3.googleusercontent.com/test"
          : "https://avatars.githubusercontent.com/u/123";
      const sync = async (image: string) => {
        const profile =
          provider === "google" ? { picture: image } : { avatar_url: image };
        const [row] = await client
          .update(users)
          .set(signInPhoto(provider, profile)!)
          .where(eq(users.id, me.id))
          .returning();
        return row;
      };
      const first = await sync(url);
      assert.equal(first.image, url);
      for (const a of avatars)
        assert.equal(
          planUpdate(first, { image: a.src }, now)?.patch?.image,
          a.src,
        );
      const pick = planUpdate(first, { image: avatars[35].src }, now)!;
      await client.update(users).set(pick.patch!).where(eq(users.id, me.id));
      const again = await sync(url + "?v=2");
      assert.equal(again.image, avatars[35].src);
      assert.equal(again.providerImage, url + "?v=2");
      const restore = planUpdate(again, { image: "provider" }, now)!;
      assert.equal(restore.patch?.image, url + "?v=2");
      await client
        .update(users)
        .set({
          image: restore.patch!.image,
          settingsRevision: 0,
          settingsUsage: {},
        })
        .where(eq(users.id, me.id));
    }
    const result = planUpdate(
      me,
      { username: "dev22", name: " Name ", location: "Kep" },
      now,
    );
    assert.equal(result?.patch?.name, "Name");
    assert.equal(result?.patch?.settingsUsage.profile?.used, 1);
    assert.equal(result?.patch?.settingsUsage.username?.used, 1);
    assert.equal(result?.patch?.isPublic, undefined);
    const limit = { used: 20, last: now, reset: now + 1000 };
    me.settingsUsage = { privacy: limit };
    assert.equal(planUpdate(me, { isPublic: true }, now)?.limited, "privacy");
    assert.equal(
      planUpdate({ ...me, isPublic: true }, { isPublic: false }, now)?.patch
        ?.isPublic,
      false,
    );
    const value = randomUUID(),
      digest = await encodePassword(value);
    assert(await matchesPassword(value, digest));
    assert(!(await matchesPassword(randomUUID(), digest)));
    assert(!(await matchesPassword(value, null)));
    await db.exec(`INSERT INTO "session" ("sessionToken","userId",expires,"oauthAt")
 VALUES ('fresh','owner',now()+interval '1 hour',now()),('stale','owner',now()+interval '1 hour',null)`);
    for (const token of ["stale", "missing", "fresh", "fresh"]) {
      const changed = await client.execute(
        changePasswordQuery("owner", 0, {}, digest, token, true),
      );
      if (token !== "fresh") assert.equal(changed.rows.length, 0);
    }
    assert.equal((await client.select().from(users))[0].settingsRevision, 1);
    assert.equal(
      (await client.execute(loginQuery("owner", "incorrect", "invalid"))).rows
        .length,
      0,
    );
    assert.equal(
      (await client.execute(loginQuery("owner", digest, "issued"))).rows.length,
      1,
    );
    const next = await encodePassword(randomUUID());
    assert.equal(
      (
        await client.execute(
          changePasswordQuery("owner", 1, {}, next, "issued", false),
        )
      ).rows.length,
      1,
    );
    assert.equal(
      (await client.execute(loginQuery("owner", digest, "old"))).rows.length,
      0,
    );
    for (let i = 1; i <= 9; i++)
      assert.equal(
        (await client.execute(attemptQuery("bucket"))).rows[0].attempts,
        i,
      );
    await db.exec("UPDATE login_limit SET expires=now()-interval '1 minute'");
    assert.equal(
      (await client.execute(attemptQuery("bucket"))).rows[0].attempts,
      1,
    );
    const slot = (await client.execute(attemptQuery("bucket"))).rows[0];
    assert.equal(slot.attempts, 2);
    assert(Number(slot.retry) > 0 && Number(slot.retry) <= 900);
    await client.execute(
      refundQuery({ bucket: "bucket", window: String(slot.window_id) }),
    );
    assert.equal(
      (await client.execute(attemptQuery("bucket"))).rows[0].attempts,
      2,
    );
    await db.exec("UPDATE login_limit SET expires=now()-interval '1 minute'");
    await client.execute(attemptQuery("bucket"));
    await client.execute(
      refundQuery({ bucket: "bucket", window: String(slot.window_id) }),
    );
    assert.equal(
      (await client.execute(attemptQuery("bucket"))).rows[0].attempts,
      2,
    );
    await client.execute(clearQuery("bucket"));
    assert.equal(
      (await client.execute(attemptQuery("bucket"))).rows[0].attempts,
      1,
    );
    for (const data of [
      { provider: "github", target: "/" },
      { provider: "google", target: "/settings" },
      { email: "A@example.org", password: value },
    ]) {
      assert.equal(loginInput(data), null);
      assert.equal(loginInput({ ...data, accepted: true }), null);
      assert.equal(loginInput({ ...data, accepted: "old" }), null);
      assert(loginInput({ ...data, accepted: policyVersion }));
      assert.equal(
        loginInput({ ...data, accepted: policyVersion, role: "other" }),
        null,
      );
    }
    const valid = {
      email: "A@example.org",
      password: value,
      accepted: policyVersion,
    };
    assert.equal(loginInput(valid)?.email, "a@example.org");
    for (const change of [
      { email: {} },
      { password: [] },
      { provider: "other" },
      { email: "a@b@c.net" },
      { password: "x".repeat(129) },
    ])
      assert.equal(loginInput({ ...valid, ...change }), null);
    const json = (type: string) =>
      new Request("https://example.org", {
        method: "POST",
        headers: { "Content-Type": type },
        body: JSON.stringify({ name: "ខ្មែរ" }),
      });
    assert.equal(await readJsonBody(json("application/json"), 18), null);
    assert.equal(await readJsonBody(json("text/application/json")), null);
    assert.equal(
      (await readJsonBody(json("application/json; charset=utf-8")))?.name,
      "ខ្មែរ",
    );
  } finally {
    await db.close();
  }
  console.log(
    "Settings, privacy, avatars, passwords, limits and session checks passed.",
  );
}
void test();
