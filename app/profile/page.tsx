import { lessonIndex } from "@/lib/path";
import { and, desc, eq, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { randomBytes } from "crypto";
import { db, hasDatabase } from "@/lib/db";
import {
  accounts,
  activity,
  badges,
  dailyPractice,
  progress,
  userBadges,
  users,
} from "@/lib/db/schema";
import { redirect } from "next/navigation";
import KumoShell from "@/components/KumoShell";
import ProfileClient, { type ProfileData } from "@/components/ProfileClient";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=%2Fprofile");
  const data: ProfileData = {
    league: { alias: "", city: "", school: "" },
    owner: session.user.id,
    signedIn: !!session?.user?.id,
    name: session.user.name ?? "",
    email: session?.user?.email ?? "",
    image: session?.user?.image ?? "",
    provider: "",
    siteSeconds: 0,
    xp: 0,
    level: 1,
    streak: 0,
    lessonsDone: 0,
    username: "",
    location: "",
    summary: "",
    socials: "",
    interests: "",
    skills: "",
    toolstack: "",
    certifications: "",
    isPublic: false,
    badges: [],
    daily: [],
    history: [],
    courseDone: {},
  };
  if (hasDatabase && db && session?.user?.id) {
    try {
      const [u] = await db
        .select()
        .from(users)
        .where(eq(users.id, session.user.id))
        .limit(1);
      if (u && !u.username) {
        for (let i = 0; i < 20 && !u.username; i++) {
          const candidate =
            "rc" +
            randomBytes(4)
              .readUInt32BE(0)
              .toString(36)
              .padStart(6, "0")
              .slice(0, 6);
          const [taken] = await db
            .select({ id: users.id })
            .from(users)
            .where(sql`lower(${users.username}) = ${candidate}`)
            .limit(1);
          if (taken) continue;
          const claimed = await db
            .update(users)
            .set({ username: candidate })
            .where(
              and(
                eq(users.id, session.user.id),
                sql`(${users.username} IS NULL OR ${users.username} = '')`,
              ),
            )
            .returning({ username: users.username });
          if (claimed[0]?.username) u.username = claimed[0].username;
        }
      }
      if (u)
        Object.assign(data, {
          league: {
            alias: u.leagueAlias || "",
            city: u.leagueCity || "",
            school: u.leagueSchool || "",
          },
          xp: u.xp,
          level: u.level,
          streak: u.streak,
          username: u.username ?? "",
          location: u.location ?? "",
          summary: u.summary ?? "",
          socials: u.socials ?? "",
          interests: u.interests ?? "",
          skills: u.skills ?? "",
          toolstack: u.toolstack ?? "",
          certifications: u.certifications ?? "",
          isPublic: u.isPublic,
        });
      const [a] = await db
        .select()
        .from(accounts)
        .where(eq(accounts.userId, session.user.id))
        .limit(1);
      if (a) data.provider = a.provider;
      const rows = await db
        .select({
          readingSeconds: progress.readingSeconds,
          practiceSeconds: progress.practiceSeconds,
          steps: progress.steps,
          claimedAt: progress.claimedAt,
          lessonId: progress.lessonId,
          completed: progress.completed,
          xpEarned: progress.xpEarned,
        })
        .from(progress)
        .where(eq(progress.userId, session.user.id))
        .orderBy(desc(progress.updatedAt));
      data.history = rows.map((r) => ({
        seconds: r.practiceSeconds + r.readingSeconds,
        steps: r.steps,
        claimed: !!r.claimedAt,
        lessonId: r.lessonId,
        completed: r.completed,
        xpEarned: r.xpEarned,
      }));
      const [time] = await db
        .select({
          seconds: sql<number>`coalesce(sum(${activity.seconds}),0)::int`,
        })
        .from(activity)
        .where(
          and(
            eq(activity.userId, session.user.id),
            eq(activity.action, "visit"),
          ),
        );
      data.siteSeconds = time?.seconds ?? 0;
      const done = rows.filter((r) => r.completed);
      data.lessonsDone = done.length;
      for (const k of ["html", "css", "javascript"])
        data.courseDone[k] = done.filter((r) =>
          r.lessonId.startsWith(k),
        ).length;
      const daily = await db
        .select()
        .from(dailyPractice)
        .where(eq(dailyPractice.userId, session.user.id))
        .orderBy(desc(dailyPractice.day))
        .limit(7);
      data.daily = daily.map((d) => ({
        day: d.day,
        completed: d.completed,
        xpEarned: d.xpEarned,
      }));
      const earned = await db
        .select({ name: badges.name, description: badges.description })
        .from(userBadges)
        .innerJoin(badges, eq(userBadges.badgeId, badges.id))
        .where(eq(userBadges.userId, session.user.id));
      data.badges = earned.map((b) => ({
        name: b.name,
        description: b.description ?? "",
      }));
      const groups = new Map<string, string[]>();
      for (const [id, { track, drill }] of lessonIndex()) {
        const name = track.name + " · " + drill.group;
        groups.set(name, [...(groups.get(name) || []), id]);
      }
      const finished = new Set(done.map((r) => r.lessonId));
      for (const [name, ids] of groups)
        if (ids.every((id) => finished.has(id)))
          data.badges.push({
            name,
            description: ids.length + " lessons mastered",
          });
    } catch {
      /* profile fields migration may not be applied yet locally */
    }
  }
  return (
    <KumoShell title="Profile">
      <ProfileClient key={data.owner} data={data} />
    </KumoShell>
  );
}
