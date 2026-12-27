import { address, catalog, practiceAddress, trackFor } from "./path";
import { courseLink, lessonName } from "./course-view";
import { introductoryLesson } from "./intro-courses";

const accountPages = new Set([
  "/",
  "/dashboard",
  "/daily",
  "/quiz",
  "/settings",
  "/profile",
  "/courses",
  "/leaderboard",
  "/learn",
]);

// Rebuild the return path from the catalogue. The same lesson is always available
// without a session through its public theory link.
export function loginDestination(callback: unknown) {
  const fallback = { target: "/dashboard", lesson: null };
  if (typeof callback !== "string") return fallback;
  if (accountPages.has(callback)) return { target: callback, lesson: null };
  // Only recreate known public lesson links from the lesson header.
  const reading =
    /^\/courses\/([a-z]+)\?lesson=([1-9]\d{0,2})(&mode=practice)?$/.exec(
      callback,
    );
  if (reading) {
    const [, key, number, practice] = reading;
    const track = trackFor(key);
    const index = Number(number) - 1;
    if (track && catalog(key)[index]) {
      return {
        target: courseLink(track, index, practice ? "practice" : "theory"),
        lesson: null,
      };
    }
    const intro = !practice && introductoryLesson(key, number);
    if (intro) {
      return {
        target: `/courses/${intro.course.key}?lesson=${intro.step + 1}`,
        lesson: null,
      };
    }
    return fallback;
  }
  const path = /^\/(courses|learn)\/([a-z]+)(?:\/([1-9]\d{0,2}))?$/.exec(
    callback,
  );
  if (path && trackFor(path[2])) {
    if (path[1] === "courses" && !path[3])
      return { target: callback, lesson: null };
    if (path[1] === "learn" && catalog(path[2])[Number(path[3]) - 1])
      return { target: callback, lesson: null };
  }
  const match = /^\/dashboard\/practice\/([a-z]+)\/([1-9]\d{0,2})$/.exec(
    callback,
  );
  if (!match) return fallback;
  const track = trackFor(match[1]);
  const index = Number(match[2]) - 1;
  if (!track) return fallback;
  const drill = catalog(track.key)[index];
  if (!drill) return fallback;
  return {
    target: practiceAddress(track.key, index),
    lesson: {
      track,
      number: index + 1,
      name: lessonName(drill) + (drill.term ? " · " + drill.term : ""),
      theory: address(track.key, index),
    },
  };
}
