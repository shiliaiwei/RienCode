ALTER TABLE "progress" ADD COLUMN "steps" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "progress" ADD COLUMN "claimedAt" timestamp;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "leagueAlias" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "leagueCity" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "leagueSchool" text;--> statement-breakpoint
UPDATE "progress" SET "steps"=2 WHERE "completed";
