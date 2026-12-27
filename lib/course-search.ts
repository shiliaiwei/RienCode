import type { CourseOption } from "./course-trail";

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

export function createCourseSearch(trail: CourseOption[]) {
  const index = trail.map((course) => ({
    course,
    names: [course.key, course.name, ...(aliases[course.key] ?? [])].map(
      normalize,
    ),
    topics: course.topics.map(normalize),
  }));

  return function findCourses(input: string) {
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
  };
}
