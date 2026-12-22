ALTER TABLE "user" ADD COLUMN "username" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "location" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "summary" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "socials" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "interests" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "skills" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "toolstack" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "certifications" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "isPublic" boolean DEFAULT false NOT NULL;