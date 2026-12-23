import { streakQuery } from "./daily";
import { and, desc, eq, notInArray, sql } from "drizzle-orm";
import type { db } from "./db";
import { activity, progress, users } from "./db/schema";
import { currentLesson, lessonScore } from "./score";
import { defaults } from "./settings";
import { tracks } from "./path";
import type { Action } from "./activity";

type Database = NonNullable<typeof db>;

export async function readDashboard(database: Database, uid: string) {
  const [me] = await database
    .select({
      progress: users.dashboardProgress,
      activity: users.dashboardActivity,
      preferences: users.preferences,
      earned: sql<number>`(SELECT count(*)::int*5 FROM learning_activity
       WHERE "userId"=${uid} AND action IN ('first','finish','claim','daily')
       AND "createdAt">=date_trunc('day', now() AT TIME ZONE 'Asia/Phnom_Penh') - interval '7 hours')`,
      level: users.level,
      streak: streakQuery(uid),
    })
    .from(users)
    .where(eq(users.id, uid))
    .limit(1);
  if (!me) return null;
  const forOwner = and(eq(progress.userId, uid), currentLesson);
  const [summary, history] = await Promise.all([
    me.progress
      ? database
          .select({
            lessonId: progress.lessonId,
            steps: progress.steps,
            completed: progress.completed,
            started: sql<boolean>`${progress.startedAt} IS NOT NULL`,
            score: lessonScore,
          })
          .from(progress)
          .where(forOwner)
          .orderBy(desc(progress.updatedAt))
      : null,
    me.activity
      ? database.batch([
          database
            .select({
              lessonId: progress.lessonId,
              updatedAt: progress.updatedAt,
              started: sql<boolean>`${progress.startedAt} IS NOT NULL`,
              readingSeconds: progress.readingSeconds,
              practiceSeconds: progress.practiceSeconds,
              views: progress.views,
              attempts: progress.attempts,
              hints: progress.hints,
              runs: progress.runs,
            })
            .from(progress)
            .where(forOwner)
            .orderBy(desc(progress.updatedAt)),
          database
            .select({
              action: activity.action,
              target: activity.target,
              seconds: activity.seconds,
              createdAt: activity.createdAt,
            })
            .from(activity)
            .where(
              and(
                eq(activity.userId, uid),
                notInArray(activity.action, ["claim", "daily"]),
              ),
            )
            .orderBy(desc(activity.createdAt))
            .limit(60),
          database
            .select({
              seconds: sql<number>`coalesce(sum(${activity.seconds}), 0)::int`,
            })
            .from(activity)
            .where(and(eq(activity.userId, uid), eq(activity.action, "visit"))),
        ])
      : null,
  ]);
  const done = summary?.filter((row) => row.completed) ?? [];
  const next =
    summary?.find((row) => !row.completed && row.started) ??
    summary?.find((row) => !row.completed);
  const prefs = me.preferences ?? defaults;
  return {
    lang: prefs.lang,
    reminder:
      me.progress && prefs.notify && me.earned < prefs.goal
        ? {
            earned: me.earned,
            goal: prefs.goal,
          }
        : null,
    summary: summary
      ? {
          score: summary.reduce((total, row) => total + row.score, 0),
          streak: me.streak,
          level: me.level,
          completed: done.length,
          next: next
            ? {
                lessonId: next.lessonId,
                started: next.started,
                steps: next.steps,
              }
            : null,
          courses: Object.fromEntries(
            tracks.map(({ key }) => [
              key,
              done.filter((row) => row.lessonId.startsWith(key + "-")).length,
            ]),
          ),
        }
      : null,
    history: history
      ? {
          rows: history[0].map((r) => ({
            ...r,
            updatedAt: r.updatedAt.toISOString(),
          })),
          recent: history[1].map((r) => ({
            ...r,
            action: r.action as Action,
            createdAt: r.createdAt.toISOString(),
          })),
          siteSeconds: history[2][0].seconds,
        }
      : null,
  };
}

export type DashboardData = NonNullable<
  Awaited<ReturnType<typeof readDashboard>>
>;
