CREATE TABLE "hint_usage" (
	"userId" text NOT NULL,
	"day" text NOT NULL,
	"used" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "hint_usage_userId_day_pk" PRIMARY KEY("userId","day")
);
--> statement-breakpoint
ALTER TABLE "hint_usage" ADD CONSTRAINT "hint_usage_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
-- Settle outstanding lesson bonuses once before retiring the manual claim action.
WITH due AS (
  UPDATE progress SET "claimedAt"=now(), "xpEarned"="xpEarned"+5
  WHERE completed AND "claimedAt" IS NULL
  RETURNING "userId", "lessonId"
), logged AS (
  INSERT INTO learning_activity (id,"userId",target,action)
  SELECT gen_random_uuid()::text,"userId","lessonId",'claim' FROM due
), totals AS (
  SELECT "userId", count(*)::int*5 AS bonus FROM due GROUP BY "userId"
)
UPDATE "user" u SET xp=u.xp+t.bonus, level=(u.xp+t.bonus)/100+1
FROM totals t WHERE u.id=t."userId";
