import { existsSync } from "node:fs";
import { hardware, headlines, parts as devices, shuffledParts } from "../lib/hardware";
import { createCourseSearch } from "../lib/course-search";
import { trail, courseOptions } from "../lib/course-trail";
import { introductoryLesson, introductions } from "../lib/intro-courses";
import { parts, partFor, courseParts } from "../lib/parts";
import { walkthrough } from "../lib/walkthrough";
import assert from "node:assert/strict";
import { loginDestination } from "../lib/login-destination";
import {
  address,
  practiceAddress,
  catalog,
  lessonId,
  tracks,
} from "../lib/path";
import { courseLink, outline } from "../lib/course-view";
import { references } from "../lib/references";
import {
  DAILY_HINTS,
  hasProPlan,
  hintFor,
  hintStatus,
  hintWindow,
} from "../lib/hints";

// The hero can pick any headline or item independently of the courses.
assert.ok(headlines.length > 1);
assert.equal(new Set(headlines).size, headlines.length);
for (const headline of headlines) assert.equal(headline.split(" ").length, 3);
const devicesAtStart = [...devices];
for (const order of [shuffledParts(() => 0), shuffledParts((size) => size - 1)]) {
  assert.deepEqual(new Set(order), new Set(devices));
}
assert.deepEqual(devices, devicesAtStart);
for (const part of devices) {
  assert.ok(hardware[part]);
  assert.ok(existsSync(`public/hardware/${part}-small.webp`));
  assert.ok(existsSync(part === "board"
    ? "public/terminal-board-mobile.webp"
    : `public/hardware/${part}.webp`));
}
for (const course of trail) {
  assert.ok(existsSync(`public/logos/ascii/${course.symbol}.webp`));
  assert.equal(course.tier, "Free");
  assert.ok(course.detail.length > 0 && course.detail.length <= 32);
}

const stops = [...tracks, ...introductions];
assert.deepEqual(
  stops.map((course) => course.key),
  ["html", "css", "javascript", "c", "cpp", "python", "react", "rust", "php"],
);
const findCourses = createCourseSearch(courseOptions);
assert.deepEqual(findCourses(""), courseOptions);
assert.deepEqual(
  trail.map((c) => c.key),
  stops.map((c) => c.key),
);
assert.ok(existsSync("public/course-map/studio.webp"));
for (const { name, key, href } of trail) {
  assert.equal(findCourses(name)[0].key, key);
  assert.equal(
    href,
    "/courses/" + key + (tracks.some((t) => t.key === key) ? "?part=all" : ""),
  );
}
assert.equal(findCourses(" js ")[0].key, "javascript");
assert.equal(findCourses("c++")[0].key, "cpp");
assert.equal(findCourses("react.js")[0].key, "react");
assert.equal(findCourses("borrow a name")[0].key, "rust");
assert.deepEqual(findCourses("unknown subject"), []);
for (const course of stops) {
  assert.ok(existsSync("public/course-map/" + course.symbol + ".webp"));
  assert.ok(existsSync("public/logos/" + course.symbol + "-original.svg"));
}
assert.equal(introductoryLesson("unknown"), null);
for (const course of introductions) {
  assert.deepEqual(introductoryLesson(course.key), { course, step: 0 });
  assert.deepEqual(introductoryLesson(course.key, "4"), { course, step: 3 });
  for (const invalid of ["0", "1.5", "5", "no"]) {
    assert.equal(introductoryLesson(course.key, invalid), null);
  }
  assert.equal(course.lessons.length, 4);
  for (const lesson of course.lessons) {
    assert.ok(
      lesson.title && lesson.text && lesson.code && lesson.output && lesson.why,
    );
  }
}

const midnight = Date.parse("2026-12-22T17:00:00Z");
assert.deepEqual(hintWindow(midnight - 1), {
  day: "2026-12-22",
  resetsAt: midnight,
});
assert.deepEqual(hintWindow(midnight), {
  day: "2026-12-23",
  resetsAt: midnight + 86400000,
});
assert.equal(DAILY_HINTS, 5);
assert.equal(hintStatus(4, false, midnight).remaining, 1);
assert.equal(hintStatus(5, false, midnight).remaining, 0);
assert.equal(hintStatus(10, false, midnight).remaining, 0);
assert.equal(hintStatus(10, true, midnight).remaining, null);
assert.equal(hasProPlan({ id: 32, plan: { name: "pro" } }, "32"), true);
assert.equal(hasProPlan({ id: 32, plan: { name: "pro" } }, "33"), false);
assert.equal(hasProPlan({ id: 32, plan: { name: "free" } }, "32"), false);
assert.equal(hasProPlan({ id: 32 }, "32"), false);

const identifiers = new Set<string>();
for (const track of tracks) {
  const rows = outline(track.key);
  const lessons = catalog(track.key);
  assert.equal(rows.length, lessons.length);
  rows.forEach((row, index) => {
    const drill = lessons[index];
    assert.equal(row.id, lessonId(track.key, index));
    assert.ok(row.group && row.name);
    assert.equal(
      courseLink(track, index),
      "/courses/" + track.key + "?lesson=" + (index + 1),
    );
    const practice = practiceAddress(track.key, index);
    const route = loginDestination(practice);
    assert.equal(route.target, practice);
    assert.equal(route.lesson?.theory, address(track.key, index));
    assert.equal(route.lesson?.number, index + 1);
    assert.equal(route.lesson?.track.key, track.key);
    assert.equal(
      courseLink(track, index, "practice"),
      courseLink(track, index) + "&mode=practice",
    );
    identifiers.add(row.id);
    const sources = references(track, index, drill);
    assert.equal(sources.length, 2);
    assert.equal(new URL(sources[0].url).hostname, "developer.mozilla.org");
    assert.ok(
      sources.every(
        (s) => new URL(s.url).protocol === "https:" && s.name.length > 0,
      ),
    );
    if (track.key === "css")
      assert.ok(
        sources[0].url.endsWith("/" + drill.example.split(/ \{ |: /)[1]),
      );
    for (const n of [0, 1]) {
      const hint = hintFor({ track, index, drill }, n);
      assert.ok(
        hint.tip &&
          hint.snippet &&
          !hint.tip.includes("undefined in the document"),
      );
    }
  });
}
assert.equal(identifiers.size, 260);
const css = tracks[1],
  drill = catalog("css")[14];
assert.match(references(css, 14, drill)[0].url, /\/font-family$/);
assert.match(hintFor({ track: css, index: 14, drill }, 1).snippet!, /\.tile/);
console.log(
  "Course navigation, references, hints, reset and plan checks passed.",
);

for (const path of [
  "/dashboard",
  "/profile",
  "/settings",
  "/courses/html",
  "/learn/css/15",
  "/courses/python?lesson=3",
  "/courses/html?lesson=60",
  "/courses/css?lesson=3&mode=practice",
]) {
  assert.equal(loginDestination(path).target, path);
}
for (const value of [
  null,
  ["/settings"],
  "https://example.org",
  "//example.org",
  "/login",
  "/courses/unknown",
  "/learn/html/61",
  "/courses/python?lesson=5",
  "/courses/python?lesson=1&mode=practice",
  "/courses/html?lesson=61",
  "/courses/html?lesson=1&next=//example.org",
  "/courses/html/1",
  "/dashboard/practice/css/0",
  "/dashboard/practice/html/61",
  "/dashboard/practice/web/1",
]) {
  assert.deepEqual(loginDestination(value), {
    target: "/dashboard",
    lesson: null,
  });
}

assert.equal(parts.length, 24);
for (const track of tracks) {
  const groups = courseParts(track.key);
  const lessons = catalog(track.key);
  assert.deepEqual(
    groups.flatMap((p) => p.items),
    outline(track.key),
  );
  assert.equal(walkthrough(track, lessons.length), undefined);
  for (const [index, drill] of lessons.entries()) {
    const part = partFor(track.key, index);
    assert.ok(part.summary && part.answer && part.question);
    assert.equal(
      part.items.find((item) => item.index === index)?.group,
      part.name,
    );
    assert.ok(walkthrough(track, index)?.length > 45, drill.title);
  }
}
