import { introductions } from "./intro-courses";
import { catalog, tracks } from "./path";

// Keep route destinations independent of search text. Intro courses already
// show the whole syllabus alongside the current lesson.
const premiumCourses = new Set<string>();

export const trail = [
  ...tracks.map(({ key, name, color, summary, symbol }) => ({
    key,
    name,
    color,
    summary,
    symbol,
    href: "/courses/" + key + "?part=all",
    topics: catalog(key).map((lesson) => lesson.title + " " + lesson.group),
    intro: false,
  })),
  ...introductions.map(({ key, name, color, summary, symbol, lessons }) => ({
    key,
    name,
    color,
    summary,
    symbol,
    href: "/courses/" + key,
    topics: lessons.map((lesson) => lesson.title),
    intro: true,
  })),
].map((course) => ({
  ...course,
  tier: premiumCourses.has(course.key) ? "Premium" : "Free",
  count: course.topics.length,
}));

const aliases: Record<string, string[]> = {
  html: ["html5"],
  css: ["css3"],
  javascript: ["js", "es6"],
  cpp: ["c plus plus"],
  python: ["py"],
  react: ["reactjs", "react.js"],
  rust: ["rs"],
};
const normalize = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[\s._-]+/g, "");
const index = trail.map((course) => ({
  course,
  names: [course.key, course.name, ...(aliases[course.key] ?? [])].map(
    normalize,
  ),
  topics: course.topics.map(normalize),
}));

export function findCourses(input: string) {
  const q = normalize(input);
  if (!q) return trail;
  const named = index.filter((row) =>
    row.names.some((name) => name.includes(q)),
  );
  if (named.length) {
    const rank = (row: (typeof index)[number]) =>
      row.names.includes(q)
        ? 0
        : row.names.some((name) => name.startsWith(q))
          ? 1
          : 2;
    return named.sort((a, b) => rank(a) - rank(b)).map((row) => row.course);
  }
  return index
    .filter((row) => row.topics.some((topic) => topic.includes(q)))
    .map((row) => row.course);
}
