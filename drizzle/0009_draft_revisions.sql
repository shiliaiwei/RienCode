ALTER TABLE "progress" ADD COLUMN IF NOT EXISTS "draftRevision" integer NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE "progress" ADD COLUMN IF NOT EXISTS "draftWriteId" text;
