ALTER TABLE "user" ADD COLUMN "showInRankings" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "showRegion" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "dashboardIdentity" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "dashboardProgress" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "dashboardActivity" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- The previous "Public profile and leaderboard" setting covered both.
-- Preserve existing participation without opting in any private account.
UPDATE "user" SET "showInRankings" = true WHERE "isPublic" = true;
