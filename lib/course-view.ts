import { catalog, lessonId, type Track, type Drill } from "./path";

const subjects: Record<string, string> = {
  "CSS Basic": "Foundations",
  "CSS Text": "Typography",
  "CSS Box": "Box model",
  "CSS Layout": "Layout",
  "CSS Flex": "Flexbox",
  "CSS Grid": "Grid",
  "CSS Responsive": "Responsive design",
  "CSS Animation": "Motion",
  "JS Basic": "Foundations",
  "JS Data": "Data types",
  "JS Function": "Functions",
  "JS Object": "Objects",
  "JS Array": "Arrays",
  "JS DOM": "The DOM",
  "JS Event": "Events",
  "JS Async": "Async JavaScript",
  "JS Advanced": "Advanced",
};
export function topic(drill: Drill) {
  return subjects[drill.group] ?? drill.group;
}
export function lessonName(drill: Drill) {
  const name = drill.title.split(" · ")[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
}
export function outline(key: Track["key"]) {
  return catalog(key).map((drill, index) => ({
    index,
    id: lessonId(key, index),
    group: topic(drill),
    name: lessonName(drill),
    detail: drill.term,
  }));
}
export function courseLink(
  track: Track,
  index: number,
  mode: "theory" | "practice" = "theory",
) {
  return (
    "/courses/" +
    track.key +
    "?lesson=" +
    (index + 1) +
    (mode === "practice" ? "&mode=practice" : "")
  );
}
export type Summary = {
  lessonId: string;
  completed: boolean;
  steps: number;
  xpEarned: number;
  startedAt: string | null;
  attempts: number;
};
