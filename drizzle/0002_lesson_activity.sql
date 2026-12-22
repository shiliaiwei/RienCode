ALTER TABLE "progress" ADD COLUMN IF NOT EXISTS "views" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "progress" ADD COLUMN IF NOT EXISTS "attempts" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "progress" ADD COLUMN IF NOT EXISTS "hints" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "progress" ADD COLUMN IF NOT EXISTS "runs" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "progress" ADD COLUMN IF NOT EXISTS "startedAt" timestamp;--> statement-breakpoint
ALTER TABLE "progress" ADD COLUMN IF NOT EXISTS "completedAt" timestamp;