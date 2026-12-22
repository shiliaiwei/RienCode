import { requireAuth } from "@/lib/require-auth";
import { desc, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db, hasDatabase } from "@/lib/db";
import { accounts, badges, dailyPractice, progress, userBadges, users } from "@/lib/db/schema";
import KumoShell from "@/components/KumoShell";
import ProfileClient, { type ProfileData } from "@/components/ProfileClient";

export default async function ProfilePage() {
  await requireAuth("/profile");
  const session = await auth();
  const data: ProfileData = {
    signedIn: !!session?.user, name: session?.user?.name ?? "Learner", email: session?.user?.email ?? "",
    image: session?.user?.image ?? "", provider: "", xp: 0, level: 1, streak: 0, lessonsDone: 0,
    username: "", location: "", summary: "", socials: "", interests: "", skills: "", toolstack: "",
    certifications: "", isPublic: false, badges: [], daily: [], history: [], courseDone: {},
  };
  if (hasDatabase && db && session?.user?.id) {
    try {
      const [u] = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
      if (u) Object.assign(data, { xp: u.xp, level: u.level, streak: u.streak, username: u.username ?? "", location: u.location ?? "", summary: u.summary ?? "", socials: u.socials ?? "", interests: u.interests ?? "", skills: u.skills ?? "", toolstack: u.toolstack ?? "", certifications: u.certifications ?? "", isPublic: u.isPublic });
      const [a] = await db.select().from(accounts).where(eq(accounts.userId, session.user.id)).limit(1);
      if (a) data.provider = a.provider;
      const rows = await db.select().from(progress).where(eq(progress.userId, session.user.id)).orderBy(desc(progress.updatedAt));
      data.history = rows.map(r => ({ lessonId: r.lessonId, completed: r.completed, xpEarned: r.xpEarned }));
      const done = rows.filter(r => r.completed);
      data.lessonsDone = done.length;
      for (const k of ["html", "css", "javascript"]) data.courseDone[k] = done.filter(r => r.lessonId.startsWith(k)).length;
      const daily = await db.select().from(dailyPractice).where(eq(dailyPractice.userId, session.user.id)).orderBy(desc(dailyPractice.day)).limit(7);
      data.daily = daily.map(d => ({ day: d.day, completed: d.completed, xpEarned: d.xpEarned }));
      const earned = await db.select({ name: badges.name, description: badges.description }).from(userBadges)
        .innerJoin(badges, eq(userBadges.badgeId, badges.id)).where(eq(userBadges.userId, session.user.id));
      data.badges = earned.map(b => ({ name: b.name, description: b.description ?? "" }));
    } catch { /* profile fields migration may not be applied yet locally */ }
  }
  return <KumoShell title="Profile"><ProfileClient data={data} /></KumoShell>;
}
