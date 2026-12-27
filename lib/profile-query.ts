import { sql } from "drizzle-orm";
import { users } from "./db/schema";
import { streakQuery } from "./daily";

// Server-only selection. Never send the whole preferences object to visitors.
export const publicProfileFields = {
  id: users.id,
  username: users.username,
  name: users.name,
  image: users.image,
  isPublic: users.isPublic,
  profileColor: sql<string | null>`${users.preferences}->>'profileColor'`,
  showCollection: users.showCollection,
  showRegion: users.showRegion,
  summary: users.summary,
  leagueCity: users.leagueCity,
  location: users.location,
  skills: users.skills,
  interests: users.interests,
  level: users.level,
  claimedLevel: sql<number>`case when ${users.isPublic} and ${users.showCollection}
    then ${users.claimedLevel} else 0 end`.mapWith(Number),
  xp: users.xp,
  // A single-table Drizzle select drops column qualifiers. Inside
  // streakQuery a bare "id" refers to the practice row, not the learner.
  streak: streakQuery(sql`${users}.${sql.identifier(users.id.name)}`),
};
