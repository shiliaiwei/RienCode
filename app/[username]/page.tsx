import { publicProfileFields } from "@/lib/profile-query";
import { provinceOf } from "@/lib/league";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { sql } from "drizzle-orm";
import { displayName, validUsername } from "@/lib/identity";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { readPublicProgress } from "@/lib/collection-query";
import CollectionItems from "@/components/AchievementSystem";
import { LayerCard } from "@cloudflare/kumo";
import ProfileCard, { profileStyle } from "@/components/ProfileCard";
export const dynamic = "force-dynamic";
export const revalidate = 0;
const getUser = cache(async (username: string) => {
  if (!db || !validUsername(username)) return null;
  const [u] = await db
    .select(publicProfileFields)
    .from(users)
    .where(sql`lower(${users.username})=${username.toLowerCase()}`)
    .limit(1);
  return u ? { ...u, name: displayName(u.name, u.username) } : null;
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
  const region = u.showRegion
    ? provinceOf(u.leagueCity || u.location || "")
    : "";
  const tags = Array.from(
    new Set(
      [u.skills, u.interests]
        .join(",")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  ).slice(0, 12);
  return (
    <main
      className="member-page member-public"
      style={profileStyle(u.profileColor)}
    >
      <nav className="member-nav" aria-label="Main">
        <Link data-cli="nav" href="/">Home</Link>
        <Link data-cli="nav" href="/courses">Courses</Link>
        <Link data-cli="nav" href="/leaderboard">Leaderboard</Link>
        <Link data-cli="nav" href={session?.user?.id ? "/profile" : "/login"}>
          {session?.user?.id ? "Profile" : "Sign in"}
        </Link>
      </nav>
      <ProfileCard
        name={name}
        username={u.username || username}
        image={u.image}
        location={region}
        isPublic={u.isPublic}
        level={u.level}
        claimedLevel={stats?.collection ? u.claimedLevel : 0}
        xp={u.xp}
        streak={u.streak}
        lessonsDone={stats?.lessonsDone}
      />
      {(u.summary || tags.length > 0) && (
        <LayerCard className="member-details kumo-double">
          <h2>About</h2>
          {u.summary && <p dir="auto">{u.summary}</p>}
          {tags.length > 0 && (
            <ul>
              {tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}
        </LayerCard>
      )}
      {stats?.collection && (
        <section aria-labelledby="collection-title">
          <h2 id="collection-title">Collection</h2>
          <CollectionItems items={stats.collection} />
        </section>
      )}
    </main>
  );
}
