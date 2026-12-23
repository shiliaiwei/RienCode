import { and, eq, sql } from "drizzle-orm";
import { defaultUsername } from "@/lib/usernames";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { activity, users } from "@/lib/db/schema";
import { readProfileProgress } from "@/lib/collection-query";
import KumoShell from "@/components/KumoShell";
import ProfileClient, { type ProfileData } from "@/components/ProfileClient";

async function loadProfile(uid: string): Promise<ProfileData | null> {
  if (!db) return null;
  const [u] = await db.select().from(users).where(eq(users.id, uid)).limit(1);
  if (!u) return null;
  u.username ||= await defaultUsername(db, uid);

  const [progress, [time]] = await Promise.all([
    readProfileProgress(db, u),
    db
      .select({
        seconds: sql<number>`coalesce(sum(${activity.seconds}),0)::int`,
      })
      .from(activity)
      .where(and(eq(activity.userId, uid), eq(activity.action, "visit"))),
  ]);
  const done = progress.history.filter((r) => r.completed);
  const courseDone: Record<string, number> = {};
  for (const k of ["html", "css", "javascript"])
    courseDone[k] = done.filter((r) => r.lessonId.startsWith(k + "-")).length;

  return {
    owner: uid,
    image: u.image ?? "",
    siteSeconds: time?.seconds ?? 0,
    ...progress,
    courseDone,
    showCollection: u.showCollection,
    showInRankings: u.showInRankings,
    showRegion: u.showRegion,
    league: {
      alias: u.leagueAlias || "",
      city: u.leagueCity || "",
      school: u.leagueSchool || "",
    },
    name: u.name ?? "",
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
  };
}

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=%2Fprofile");
  const data = await loadProfile(session.user.id).catch(() => null);
  return (
    <KumoShell title="Profile">
      {data ? (
        <ProfileClient key={data.owner} data={data} />
      ) : (
        <p className="rc-account" role="status">
          Profile unavailable. Please try again.
        </p>
      )}
    </KumoShell>
  );
}
