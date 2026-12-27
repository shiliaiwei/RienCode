import { badgeBand, badgeBands } from "../lib/level-badges";
import { levelTier } from "../lib/league";
import { homeScene } from "../lib/home-scene";

import assert from "node:assert/strict";
import {
  buildCollection,
  filterCollection,
  sharesCollection,
} from "../lib/collection";
import { lessonIndex } from "../lib/path";
import { profileUnlocks } from "../lib/unlocks";

import {
  activitySeries,
  bounds,
  describeTime,
  HOUR,
  totals,
} from "../lib/profile-activity";
const history = [...lessonIndex().keys()].map((lessonId) => ({
  lessonId,
  completed: true,
}));
const empty = profileUnlocks([], 0);
assert.equal(empty.earned, 0);
assert.equal(empty.list.length, 16);
assert.equal(empty.closest?.href, "/dashboard/practice/html/1");
const partial = profileUnlocks(
  [
    history[0],
    history[0],
    { ...history[1], completed: false },
    { lessonId: "old", completed: true },
  ],
  0,
);
assert.equal(partial.earned, 1);
assert.equal(partial.list.find((x) => x.id === "five")?.current, 1);
assert.equal(partial.closest?.href, "/dashboard/practice/css/1");
assert.equal(profileUnlocks(history.slice(0, 5), 100).earned, 3);
assert.equal(profileUnlocks(history.slice(0, 5), 99).earned, 2);
const done = profileUnlocks(history, 3900, 30);
assert.equal(done.earned, done.list.length);
assert.equal(done.closest, undefined);
assert.equal(new Set(done.list.map((a) => a.id)).size, 16);
assert.ok(done.list.every((x) => x.current === x.target));
console.log(
  "Profile unlocks passed for empty, repeated, partial and completed histories.",
);

assert.equal(profileUnlocks([], 0, 2).earned, 0);
assert.equal(profileUnlocks([], 0, 3).earned, 1);
assert.equal(profileUnlocks([], 0, 7).earned, 2);
assert.equal(profileUnlocks([], 0, 30).earned, 3);

const at = Date.parse("2026-12-23T12:00:00Z");
const { monday, week, start } = bounds(at);
assert.equal(new Date(week).toISOString(), "2026-12-20T17:00:00.000Z");
assert.equal(new Date(monday).getUTCDay(), 0);
assert.equal(start, at - 24 * HOUR);
const row = { xp: 15, lessons: 1, missions: 2, actions: 5 };
const series = activitySeries(at, [
  { ...row, kind: "hour", slot: 0 },
  { ...row, kind: "day", slot: 85 },
  { ...row, kind: "lifetime", slot: 25, xp: 90 },
]);
assert.equal(series.days.length, 87);
assert.equal(series.hours.length, 24);
assert.equal(series.xpDays, 25);
assert.equal(series.dailyPeak, 90);
assert.deepEqual(totals(series.days), row);
assert.deepEqual(totals(series.hours), row);
assert.equal(describeTime(series.hours[4].at, true), "22 Dec · 23:00–00:00");
assert.equal(activitySeries(week).days.length, 85);
assert.equal(activitySeries(week - 1).days.length, 91);
assert.equal(new Set(done.list.map((a) => a.name)).size, 16);

const noActivity = { daily: 0, dailyPeak: 0, xpDays: 0 };
const firstLevel = { xp: 0, level: 1, streak: 0 };
const unstarted = buildCollection(firstLevel, [], [], noActivity);
const starter = filterCollection(unstarted, "Unlocked");
assert.deepEqual(
  starter.tiers.map((item) => item.v),
  ["V1"],
);
assert.deepEqual(starter.vault, []);
assert.deepEqual(starter.awards, []);
assert.deepEqual(starter.badges, []);
assert.deepEqual(starter.rewards, []);

const lesson = { ...history[0], claimed: true };
const newCollection = buildCollection(
  { ...firstLevel, xp: 15 },
  [lesson, lesson, { ...history[1], completed: false, claimed: false }],
  [],
  noActivity,
);
const earned = filterCollection(newCollection, "Unlocked");
assert.deepEqual(
  earned.vault.map((v) => [v.name, v.count]),
  [["Lesson", 1]],
);
assert.deepEqual(
  earned.rewards.map((r) => r.name),
  ["Bootloader"],
);
assert.deepEqual(
  earned.awards.map((a) => a.name),
  ["First Steps"],
);
assert.equal(filterCollection(newCollection, "Locked").tiers.length, 5);
assert.equal(filterCollection(newCollection, "All").rewards.length, 16);

const foundations = { name: "HTML · Foundations", description: "Foundations" };
const completeGroup = history
  .slice(0, 15)
  .map((r) => ({ ...r, claimed: true }));
const withBadges = buildCollection(
  { xp: 275, level: 3, streak: 7 },
  completeGroup,
  [foundations, { name: "Special", description: null }],
  { daily: 8, dailyPeak: 50, xpDays: 8 },
);
const unlocked = filterCollection(withBadges, "Unlocked");
assert.deepEqual(
  unlocked.vault.map((v) => v.count),
  [15, 8, 2],
);
assert.deepEqual(
  unlocked.badges.map((b) => b.name),
  [foundations.name, "Special"],
);
assert.deepEqual(
  unlocked.tiers.map((t) => t.v),
  ["V1", "V2", "V3"],
);
assert.ok(unlocked.awards.some((a) => a.id === "claim-master"));
assert.ok(unlocked.awards.some((a) => a.id === "daily-peak"));
assert.ok(unlocked.rewards.some((r) => r.id === "hourglass"));
assert.ok(!unlocked.rewards.some((r) => r.id === "flame"));
assert.deepEqual(filterCollection(withBadges, "Locked").badges, []);
assert.equal(
  buildCollection(firstLevel, completeGroup, [], noActivity).badges[0].name,
  foundations.name,
);

for (const isPublic of [false, true])
  for (const showCollection of [false, true])
    assert.equal(
      sharesCollection({ isPublic, showCollection }),
      isPublic && showCollection,
    );
console.log(
  "Profile collection, earned-only filters and privacy checks passed.",
);

// Labels continue to use the original membership thresholds. Only the
// numeric badge changes colors every ten levels.
assert.equal(levelTier(9).name, "Expert");
assert.equal(levelTier(10).name, "Master");
assert.equal(levelTier(100).name, "Master");
assert.equal(badgeBands.length, 11);
for (let i = 0; i <= 10; i++) {
  const first = i === 0 ? 1 : i * 10;
  assert.equal(badgeBand(first).min, first);
  assert.equal(badgeBand(i * 10 + 9).min, first);
}
assert.equal(badgeBand(101).min, 100);
assert.equal(badgeBand(1000).min, 100);

const midnight = Date.parse("2026-12-26T17:00:00Z");
const period = 24 * HOUR;
assert.equal(homeScene(midnight - 1).next, midnight);
assert.deepEqual(homeScene(midnight), homeScene(midnight + period - 1));
assert.equal(homeScene(midnight).next, midnight + period);
const scenes = Array.from(
  { length: 60 },
  (_, i) => homeScene(midnight + i * period).network,
);
assert.equal(scenes.filter(Boolean).length, 30);
assert.ok(scenes.some((scene, i) => i && scene === scenes[i - 1]));
assert.ok(
  !scenes.some(
    (scene, i) => i > 1 && scene === scenes[i - 1] && scene === scenes[i - 2],
  ),
);
