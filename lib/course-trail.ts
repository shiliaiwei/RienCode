import { introductions } from "./intro-courses";
import { catalog, tracks } from "./path";

// Keep route destinations independent of search text. Intro courses already
// show the whole syllabus alongside the current lesson.
const premiumCourses = new Set<string>();

const details: Record<string, string> = {
  html: "Build your first web page.",
  css: "Style a responsive layout.",
  javascript: "Make pages interactive.",
  c: "Use loops and arrays.",
  cpp: "Build a score tracker.",
  python: "Write reusable functions.",
  react: "Build a live course list.",
  rust: "Explore data ownership.",
  php: "Create a lesson summary.",
};

export const trail = [
  ...tracks.map(({ key, name, summary, symbol }) => ({
    key,
    name,
    summary,
    symbol,
    href: "/courses/" + key + "?part=all",
    topics: catalog(key).map((lesson) => lesson.title + " " + lesson.group),
    intro: false,
  })),
  ...introductions.map(({ key, name, summary, symbol, lessons }) => ({
    key,
    name,
    summary,
    symbol,
    href: "/courses/" + key,
    topics: lessons.map((lesson) => lesson.title),
    intro: true,
  })),
].map((course) => ({
  ...course,
  detail: details[course.key] ?? course.summary,
  tier: premiumCourses.has(course.key) ? "Premium" : "Free",
  count: course.topics.length,
}));

// The browser only needs the searchable titles and result labels. Keep the
// curriculum, examples and complete introductory lessons on the server.
export const courseOptions = trail.map(
  ({ key, name, symbol, href, topics, intro, count }) => ({
    key,
    name,
    symbol,
    href,
    topics,
    intro,
    count,
  }),
);
export type CourseOption = (typeof courseOptions)[number];
