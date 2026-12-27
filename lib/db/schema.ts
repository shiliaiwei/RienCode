import type { Preferences, Usage } from "../settings";
import { jsonb, index, boolean, integer, pgTable, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";

export const users = pgTable("user", {
  providerImage: text("providerImage"),
  photoProvider: text("photoProvider"),
  preferences: jsonb("preferences").$type<Preferences>(),
  settingsUsage: jsonb("settingsUsage").$type<Usage>().notNull().default({}),
  settingsRevision: integer("settingsRevision").notNull().default(0),
  leagueAlias: text("leagueAlias"), leagueCity: text("leagueCity"), leagueSchool: text("leagueSchool"),
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name"), email: text("email").unique(), emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"), xp: integer("xp").notNull().default(0), level: integer("level").notNull().default(1),
  claimedLevel: integer("claimedLevel").notNull().default(0),
  streak: integer("streak").notNull().default(0), username: text("username"), location: text("location"), summary: text("summary"), socials: text("socials"), interests: text("interests"), skills: text("skills"), toolstack: text("toolstack"), certifications: text("certifications"), isPublic: boolean("isPublic").notNull().default(false),
  showCollection: boolean("showCollection").notNull().default(false),
  showInRankings: boolean("showInRankings").notNull().default(false),
  showRegion: boolean("showRegion").notNull().default(false),
  dashboardIdentity: boolean("dashboardIdentity").notNull().default(true),
  dashboardProgress: boolean("dashboardProgress").notNull().default(true),
  dashboardActivity: boolean("dashboardActivity").notNull().default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export const accounts = pgTable("account", {
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").$type<AdapterAccountType>().notNull(), provider: text("provider").notNull(),
  providerAccountId: text("providerAccountId").notNull(), refresh_token: text("refresh_token"), access_token: text("access_token"),
  expires_at: integer("expires_at"), token_type: text("token_type"), scope: text("scope"), id_token: text("id_token"), session_state: text("session_state"),
}, (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })]);
export const sessions = pgTable("session", {
  oauthAt: timestamp("oauthAt").defaultNow(),
  sessionToken: text("sessionToken").primaryKey(), userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});
export const verificationTokens = pgTable("verificationToken", {
  identifier: text("identifier").notNull(), token: text("token").notNull(), expires: timestamp("expires", { mode: "date" }).notNull(),
}, (t) => [primaryKey({ columns: [t.identifier, t.token] })]);
export const progress = pgTable("progress", {
  files: jsonb("files").$type<{html:string;css:string;javascript:string}>(), draftAt: timestamp("draftAt"), draftRevision: integer("draftRevision").notNull().default(0), draftWriteId: text("draftWriteId"),
  readingSeconds: integer("readingSeconds").notNull().default(0), practiceSeconds: integer("practiceSeconds").notNull().default(0), timedAt: timestamp("timedAt"),
  steps: integer("steps").notNull().default(0), claimedAt: timestamp("claimedAt"),
  views: integer("views").notNull().default(0), attempts: integer("attempts").notNull().default(0), hints: integer("hints").notNull().default(0), runs: integer("runs").notNull().default(0), startedAt: timestamp("startedAt"), completedAt: timestamp("completedAt"),
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  lessonId: text("lessonId").notNull(), completed: boolean("completed").notNull().default(false),
  score: integer("score").notNull().default(0), xpEarned: integer("xpEarned").notNull().default(0),
  savedCode: text("savedCode"), updatedAt: timestamp("updatedAt").defaultNow().notNull(),
}, (t) => [uniqueIndex("progress_user_lesson").on(t.userId, t.lessonId)]);
export const dailyPractice = pgTable("daily_practice", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  day: text("day").notNull(), completed: boolean("completed").notNull().default(false), xpEarned: integer("xpEarned").notNull().default(0),
}, (t) => [uniqueIndex("daily_user_day").on(t.userId, t.day)]);
export const badges = pgTable("badge", {
  id: text("id").primaryKey(), name: text("name").notNull(), icon: text("icon").notNull(), description: text("description"),
});
export const userBadges = pgTable("user_badge", {
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  badgeId: text("badgeId").notNull().references(() => badges.id, { onDelete: "cascade" }),
  earnedAt: timestamp("earnedAt").defaultNow().notNull(),
}, (t) => [primaryKey({ columns: [t.userId, t.badgeId] })]);

export const activity = pgTable("learning_activity", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  target: text("target").notNull(),
  timedAt: timestamp("timedAt").defaultNow().notNull(),
  seconds: integer("seconds").notNull().default(0),
  action: text("action").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull()
}, (t) => [index("activity_user_date").on(t.userId,t.createdAt)]);

export const hintUsage = pgTable("hint_usage", {
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  day: text("day").notNull(),
  used: integer("used").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.userId, t.day] })]);

export const credentials = pgTable("password_credential", {
  userId: text("userId").primaryKey().references(() => users.id, {onDelete:"cascade"}),
  digest: text("digest").notNull(),
});
export const loginLimits = pgTable("login_limit", {
  bucket: text("bucket").primaryKey(),
  attempts: integer("attempts").notNull(),
  expires: timestamp("expires").notNull(),
}, (t) => [index("login_expiration").on(t.expires)]);

export const activityClock = pgTable("activity_clock", {
  userId: text("userId").primaryKey().references(() => users.id, {onDelete:"cascade"}),
  lastAt: timestamp("lastAt").notNull(),
  credit: integer("credit").notNull().default(0),
});
