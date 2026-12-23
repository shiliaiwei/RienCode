import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { readPublicProgress } from "@/lib/collection-query";
import CollectionItems from "@/components/AchievementSystem";
import LevelPin from "@/components/LevelPin";
export const dynamic = "force-dynamic";
export const revalidate = 0;
const reserved = new Set([
  "api",
  "courses",
  "daily",
  "dashboard",
  "leaderboard",
  "learn",
  "login",
  "profile",
  "projects",
  "quiz",
  "resources",
  "settings",
  "variants",
  "favicon.ico",
]);
const getUser = cache(async (username: string) => {
  if (
    !db ||
    reserved.has(username.toLowerCase()) ||
    !/^[a-zA-Z0-9_-]{3,40}$/.test(username)
  )
    return null;
  const [u] = await db
    .select({
      id: users.id,
      username: users.username,
      name: users.name,
      image: users.image,
      isPublic: users.isPublic,
      showCollection: users.showCollection,
      summary: users.summary,
      leagueCity: users.leagueCity,
      location: users.location,
      skills: users.skills,
      interests: users.interests,
      level: users.level,
      xp: users.xp,
      streak: users.streak,
    })
    .from(users)
    .where(sql`lower(${users.username})=${username.toLowerCase()}`)
    .limit(1);
  return u || null;
});
export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const u = await getUser(username).catch(() => null);
  if (!u || !u.isPublic) return { title: "RienCode profile" };
  return {
    title: `${u.name || username} (@${u.username}) · RienCode`,
    description: u.summary || `${u.name || username} on RienCode`,
    openGraph: {
      title: `${u.name || username} · RienCode`,
      images: u.image ? [u.image] : [],
    },
  };
}
export default async function PublicProfile({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const u = await getUser(username).catch(() => null);
  if (!u || !db) notFound();
  const session = await auth().catch(() => null);
  const owner = session?.user?.id === u.id;
  if (!u.isPublic && !owner) notFound();
  const stats = await readPublicProgress(db, u).catch(() => null);
  const name = u.name || u.username || username;
  const state = u.leagueCity || u.location || "Cambodia";
  return (
    <main className="public-profile">
      <header className="public-top">
        <Link href="/" className="public-brand">
          <img src="/logo-primary.png" alt="RienCode" />
          <strong>RienCode</strong>
        </Link>
        <nav>
          <Link href="/courses">Courses</Link>
          <Link href="/leaderboard">Leaderboard</Link>
          <Link href={owner ? "/profile" : "/login"}>
            {owner ? "Edit profile" : "Sign in"}
          </Link>
        </nav>
      </header>
      <section className="public-card">
        {owner && (
          <p className="public-owner">
            {u.isPublic
              ? "Public profile"
              : "Private preview · only you can see this"}{" "}
            · <Link href="/settings#privacy">Privacy settings</Link>
          </p>
        )}
        <div className="public-head">
          {u.image ? (
            <img className="public-avatar" src={u.image} alt={name} />
          ) : (
            <span className="public-avatar public-initial">
              {name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="profile-identity">
            <div className="profile-name-row">
              <h1>{name}</h1>
              <LevelPin level={u.level} />
            </div>
            <span className="profile-username">@{u.username}</span>
            <span className="public-state">
              <img src="/flags/cambodia.svg" alt="Cambodia flag" />
              {state}
            </span>
          </div>
        </div>
        {u.summary && <p className="public-summary">{u.summary}</p>}
        <div className="profile-stats">
          <div className="profile-stat xp">
            <b>{u.xp.toLocaleString()}</b>Total XP
          </div>
          <div className="profile-stat level">
            <b>Level {u.level}</b>Current level
          </div>
          <div className="profile-stat lessons">
            <b>{stats?.lessonsDone ?? "—"}</b>Lessons complete
          </div>
          <div className="profile-stat streak">
            <b>{u.streak}</b>Day streak
          </div>
        </div>
        {(u.skills || u.interests) && (
          <div className="public-tags">
            {[u.skills, u.interests]
              .filter(Boolean)
              .join(",")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 12)
              .map((s) => (
                <span key={s}>{s}</span>
              ))}
          </div>
        )}
      </section>
      {stats?.collection && (
        <section
          className="public-card public-collection"
          aria-labelledby="collection-title"
        >
          <h2 id="collection-title">Collection</h2>
          <CollectionItems items={stats.collection} />
        </section>
      )}
    </main>
  );
}
