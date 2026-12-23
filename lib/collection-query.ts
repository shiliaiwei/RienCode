import { and, count, desc, eq, sql } from "drizzle-orm";
import type { db } from "./db";
import { badges, dailyPractice, progress, userBadges } from "./db/schema";
import { activitySeries, type Aggregate } from "./profile-activity";
import { activityQuery, xpMilestones } from "./profile-activity-query";
import {
  buildCollection,
  filterCollection,
  sharesCollection,
  type ProfileStats,
  type Visibility,
} from "./collection";

type Database = NonNullable<typeof db>;
type Member = ProfileStats & { id: string };

const lessonRewards = {
  lessonId: progress.lessonId,
  completed: progress.completed,
  claimed: sql<boolean>`${progress.claimedAt} IS NOT NULL`,
};

function badgeAndDailyQueries(database: Database, uid: string) {
  return [
    database
      .select({ name: badges.name, description: badges.description })
      .from(userBadges)
      .innerJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(eq(userBadges.userId, uid)),
    database
      .select({ total: count() })
      .from(dailyPractice)
      .where(
        and(eq(dailyPractice.userId, uid), eq(dailyPractice.completed, true)),
      ),
  ] as const;
}

export async function readProfileProgress(database: Database, user: Member) {
  const asOf = Date.now();
  const [history, calendar, granted, [daily]] = await database.batch([
    database
      .select({
        ...lessonRewards,
        seconds: sql<number>`${progress.readingSeconds} + ${progress.practiceSeconds}`,
        steps: progress.steps,
        xpEarned: progress.xpEarned,
      })
      .from(progress)
      .where(eq(progress.userId, user.id))
      .orderBy(desc(progress.updatedAt)),
    database.execute(activityQuery(user.id, asOf)),
    ...badgeAndDailyQueries(database, user.id),
  ]);
  const activity = activitySeries(
    asOf,
    calendar.rows as unknown as Aggregate[],
  );
  const collection = buildCollection(user, history, granted, {
    daily: daily.total,
    xpDays: activity.xpDays,
    dailyPeak: activity.dailyPeak,
  });
  return {
    history,
    activity,
    collection,
    lessonsDone: history.filter((r) => r.completed).length,
  };
}

// The username route is a public preview, including for the owner. Keep
// history, private progress and locked goals inside the server boundary.
export async function readPublicProgress(
  database: Database,
  user: Member & Visibility,
) {
  const completed = and(
    eq(progress.userId, user.id),
    eq(progress.completed, true),
  );
  if (!sharesCollection(user)) {
    const [row] = await database
      .select({ lessonsDone: count() })
      .from(progress)
      .where(completed);
    return { lessonsDone: row.lessonsDone, collection: null };
  }
  const [lessons, milestones, granted, [daily]] = await database.batch([
    database.select(lessonRewards).from(progress).where(completed),
    database.execute(xpMilestones(user.id, Date.now())),
    ...badgeAndDailyQueries(database, user.id),
  ]);
  const collection = buildCollection(user, lessons, granted, {
    daily: daily.total,
    xpDays: Number(milestones.rows[0].days),
    dailyPeak: Number(milestones.rows[0].peak),
  });
  return {
    lessonsDone: lessons.length,
    collection: filterCollection(collection, "Unlocked"),
  };
}
