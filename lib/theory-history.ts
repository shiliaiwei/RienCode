import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "./db";
import { activity, progress, users } from "./db/schema";

export async function theoryHistory(owner: string, ids: string[]) {
  if (!db) return null;
  try {
    const [account, opened, recent] = await Promise.all([
      db
        .select({ preferences: users.preferences })
        .from(users)
        .where(eq(users.id, owner)),
      db
        .select({ id: progress.lessonId, views: progress.views })
        .from(progress)
        .where(
          and(eq(progress.userId, owner), inArray(progress.lessonId, ids)),
        ),
      db
        .select({ id: activity.target })
        .from(activity)
        .where(
          and(
            eq(activity.userId, owner),
            eq(activity.action, "view"),
            inArray(activity.target, ids),
          ),
        )
        .orderBy(desc(activity.timedAt))
        .limit(1),
    ]);
    return {
      theme: account[0]?.preferences?.theoryTheme ?? "Brand",
      viewed: opened.filter((r) => r.views > 0).map((r) => r.id),
      last: recent[0]?.id,
    };
  } catch {
    return null;
  }
}
