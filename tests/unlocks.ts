import assert from "node:assert/strict";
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
  { ...row, kind: "lifetime", slot: 25 },
]);
assert.equal(series.days.length, 87);
assert.equal(series.hours.length, 24);
assert.equal(series.xpDays, 25);
assert.deepEqual(totals(series.days), row);
assert.deepEqual(totals(series.hours), row);
assert.equal(describeTime(series.hours[4].at, true), "22 Dec · 23:00–00:00");
assert.equal(activitySeries(week).days.length, 85);
assert.equal(activitySeries(week - 1).days.length, 91);
assert.equal(new Set(done.list.map((a) => a.name)).size, 16);
