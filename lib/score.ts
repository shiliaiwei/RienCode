import { inArray, sql } from "drizzle-orm";
import { progress } from "./db/schema";
import { lessonIndex } from "./path";

// The grading transaction writes one progress row per user and lesson.
// Ignore obsolete lesson IDs and any score inconsistent with its checkpoints.
export const currentLesson = inArray(progress.lessonId, [
  ...lessonIndex().keys(),
]);
export const lessonScore = sql<number>`
  CASE
    WHEN ${progress.steps} = 2 AND ${progress.completed} AND ${progress.score} = 100 THEN 100
    WHEN ${progress.steps} = 1 AND NOT ${progress.completed} AND ${progress.score} = 50 THEN 50
    ELSE 0
  END`;
