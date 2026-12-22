import { desc, eq } from "drizzle-orm";
import { db } from "./db";
import { progress } from "./db/schema";
import type { Summary } from "./course-view";

// Read only the signed-in learner's marks. Never include editor files in the outline.
export async function courseProgress(
  owner?: string,
): Promise<Summary[] | null> {
  if (!owner) return [];
  if (!db) return null;
  const { lessonId, completed, steps, xpEarned, startedAt, attempts } =
    progress;
  try {
    const marks = await db
      .select({ lessonId, completed, steps, xpEarned, startedAt, attempts })
      .from(progress)
      .where(eq(progress.userId, owner))
      .orderBy(desc(progress.updatedAt));
    return marks.map((row) => ({
      ...row,
      startedAt: row.startedAt?.toISOString() ?? null,
    }));
  } catch {
    return null;
  }
}
