import { lessonIndex, practiceAddress, tracks } from "./path";

const lessons = lessonIndex();
const courses = tracks.map((track) => ({
  ...track,
  entries: [...lessons].filter(([, entry]) => entry.track.key === track.key),
}));

type RecordEntry = { lessonId: string; completed: boolean };
export type Unlock = {
  id: string;
  name: string;
  goal: string;
  current: number;
  target: number;
  earned: boolean;
  href: string;
};

// Rebuild from authenticated progress on every profile load. No client claims,
// extra XP, account privileges or duplicate award records.
export function profileUnlocks(history: RecordEntry[], xp: number, xpDays = 0) {
  const done = new Set(
    history
      .filter((r) => r.completed && lessons.has(r.lessonId))
      .map((r) => r.lessonId),
  );
  const paths = courses.map((course) => {
    const remaining = course.entries.filter(([id]) => !done.has(id));
    return {
      ...course,
      total: course.entries.length,
      count: course.entries.length - remaining.length,
      next: remaining.length
        ? practiceAddress(course.key, remaining[0][1].index)
        : undefined,
    };
  });
  const next = paths.find((p) => p.next)?.next ?? "/courses";
  const list: Unlock[] = [];
  function add(
    id: string,
    name: string,
    goal: string,
    current: number,
    target: number,
    href = next,
  ) {
    list.push({
      id,
      name,
      goal,
      current: Math.min(current, target),
      target,
      earned: current >= target,
      href,
    });
  }
  add(
    "first",
    "Bootloader",
    "Finish your first hands-on lesson.",
    done.size,
    1,
  );
  add(
    "five",
    "Wildcard",
    "Finish five lessons across any courses.",
    done.size,
    5,
  );
  add(
    "xp",
    "Power supply",
    "Earn 100 XP from lessons or daily rewards.",
    xp,
    100,
  );
  add(
    "trio",
    "Network hub",
    "Finish one lesson in each language.",
    paths.filter((p) => p.count > 0).length,
    3,
    paths.find((p) => !p.count)?.next,
  );
  add("twenty", "Breakpoint", "Complete 20 lessons in total.", done.size, 20);
  add(
    "half",
    "Peak memory",
    "Complete half of the full curriculum.",
    done.size,
    Math.ceil(lessons.size / 2),
  );
  const concepts = {
    html: ["HTML element", "DOM tree"],
    css: ["CSS selector", "Cascade"],
    javascript: ["Event listener", "JavaScript module"],
  };
  for (const path of paths) {
    add(
      path.key + "-ten",
      concepts[path.key][0],
      "Complete 10 " + path.name + " lessons.",
      path.count,
      10,
      path.next,
    );
    add(
      path.key + "-all",
      concepts[path.key][1],
      "Complete all " + path.total + " " + path.name + " lessons.",
      path.count,
      path.total,
      path.next,
    );
  }
  add(
    "all",
    "Web stack",
    "Complete every HTML, CSS and JavaScript lesson.",
    done.size,
    lessons.size,
  );
  add("compass", "Router", "Earn XP on 3 different days.", xpDays, 3, "/daily");
  add(
    "hourglass",
    "Scheduler",
    "Earn XP on 7 different days.",
    xpDays,
    7,
    "/daily",
  );
  add(
    "flame",
    "Hot reload",
    "Earn XP on 30 different days.",
    xpDays,
    30,
    "/daily",
  );
  const earned = list.filter((a) => a.earned).length;
  const closest = list
    .filter((a) => !a.earned)
    .sort((a, b) => b.current / b.target - a.current / a.target)[0];
  return { list, earned, closest };
}
