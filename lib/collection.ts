import {
  awardDefs,
  memberTiers,
  type AchievementMetrics,
} from "./achievements";
import { lessonIndex } from "./path";
import { profileUnlocks } from "./unlocks";

type Badge = { name: string; description: string | null };
type Lesson = { lessonId: string; completed: boolean; claimed: boolean };
export type ProfileStats = Pick<AchievementMetrics, "xp" | "level" | "streak">;
export type Visibility = { isPublic: boolean; showCollection: boolean };

export function sharesCollection(profile: Visibility) {
  return profile.isPublic === true && profile.showCollection === true;
}

const groups = new Map<string, string[]>();
for (const [id, { track, drill }] of lessonIndex()) {
  const name = track.name + " · " + drill.group;
  groups.set(name, [...(groups.get(name) ?? []), id]);
}

// Both profile views use the same award rules. Reading a collection never
// writes progress or grants extra XP.
export function buildCollection(
  profile: ProfileStats,
  history: Lesson[],
  granted: Badge[],
  activity: { daily: number; dailyPeak: number; xpDays: number },
) {
  const finished = new Set(
    history.filter((r) => r.completed).map((r) => r.lessonId),
  );
  const claimed = new Set(
    history.filter((r) => r.completed && r.claimed).map((r) => r.lessonId),
  );
  const badges = new Map(granted.map((b) => [b.name, b]));
  for (const [name, ids] of groups) {
    if (!badges.has(name) && ids.every((id) => finished.has(id)))
      badges.set(name, { name, description: ids.length + " lessons mastered" });
  }
  const metrics: AchievementMetrics = {
    xp: profile.xp,
    level: profile.level,
    streak: profile.streak,
    lessons: finished.size,
    daily: activity.daily,
    dailyPeak: activity.dailyPeak,
    badges: badges.size,
    claims: claimed.size + activity.daily + badges.size,
  };
  const vault = [
    { name: "Lesson", count: claimed.size, color: "#00D5C8", deep: "#063B4D" },
    { name: "Daily", count: activity.daily, color: "#FFC800", deep: "#5C4300" },
    { name: "Badge", count: badges.size, color: "#D09AFF", deep: "#3D1D63" },
  ];
  return {
    vault: vault.map((item) => ({ ...item, earned: item.count > 0 })),
    rewards: profileUnlocks(history, metrics.xp, activity.xpDays).list,
    tiers: memberTiers.map((tier) => ({
      ...tier,
      earned: metrics.level >= tier.min,
    })),
    awards: awardDefs.map(({ value, ...award }) => {
      const current = Math.min(value(metrics), award.target);
      return { ...award, current, earned: current >= award.target };
    }),
    badges: [...badges.values()],
  };
}

export type Collection = ReturnType<typeof buildCollection>;
export type CollectionFilter = "Unlocked" | "Locked" | "All";

export function filterCollection(
  items: Collection,
  filter: CollectionFilter,
): Collection {
  if (filter === "All") return items;
  const unlocked = filter === "Unlocked";
  const matches = (item: { earned: boolean }) => item.earned === unlocked;
  return {
    vault: items.vault.filter(matches),
    rewards: items.rewards.filter(matches),
    tiers: items.tiers.filter(matches),
    awards: items.awards.filter(matches),
    badges: unlocked ? items.badges : [],
  };
}
