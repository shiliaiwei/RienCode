import "../login/login.css";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { auth, signOut } from "@/auth";
import { db, hasDatabase } from "@/lib/db";
import { progress, users } from "@/lib/db/schema";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) return <main className="profile-page"><section className="profile-card"><h1>Your Palace room</h1><p>Sign in to save progress, XP and rewards. Courses stay public.</p><p><Link href="/login">Sign in</Link> · <Link href="/learn">Open Lesson 1</Link></p></section></main>;
  let xp = 0, level = 1, streak = 0, done = 0;
  if (hasDatabase && db && session.user.id) {
    const [u] = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
    if (u) { xp = u.xp; level = u.level; streak = u.streak; }
    done = (await db.select().from(progress).where(eq(progress.userId, session.user.id))).filter((r) => r.completed).length;
  }
  return <main className="profile-page">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="logo" src="/logo-dark-transparent.png" alt="RienCode" width={1167} height={217} />
    <section className="profile-card">
      <h1>{session.user.name ?? "Learner"}</h1><p>{session.user.email ?? ""}</p>
      <div className="profile-grid"><div><b>{level}</b>Level</div><div><b>{xp}</b>XP</div><div><b>{streak}</b>Day streak</div></div>
      <p>{done} lesson{done === 1 ? "" : "s"} completed{hasDatabase ? "" : " · database not connected yet"}</p>
      <p><Link href="/learn">Continue Lesson 1</Link></p>
      <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}><button type="submit">Sign out</button></form>
    </section></main>;
}
