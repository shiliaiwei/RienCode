CREATE TABLE "learning_activity" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"target" text NOT NULL,
	"timedAt" timestamp DEFAULT now() NOT NULL,
	"seconds" integer DEFAULT 0 NOT NULL,
	"action" text NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "progress" ADD COLUMN "files" jsonb;--> statement-breakpoint
ALTER TABLE "progress" ADD COLUMN "draftAt" timestamp;--> statement-breakpoint
ALTER TABLE "progress" ADD COLUMN "readingSeconds" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "progress" ADD COLUMN "practiceSeconds" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "progress" ADD COLUMN "timedAt" timestamp;--> statement-breakpoint
ALTER TABLE "learning_activity" ADD CONSTRAINT "learning_activity_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activity_user_date" ON "learning_activity" USING btree ("userId","createdAt");