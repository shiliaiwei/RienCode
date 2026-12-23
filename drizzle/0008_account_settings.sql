ALTER TABLE "user" ADD COLUMN preferences jsonb,
  ADD COLUMN "providerImage" text,
  ADD COLUMN "photoProvider" text,
  ADD COLUMN "settingsUsage" jsonb DEFAULT '{}' NOT NULL,
  ADD COLUMN "settingsRevision" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
-- Before this migration Auth.js populated image from the sign-in provider.
UPDATE "user" SET "providerImage"=image,
  "photoProvider"=CASE WHEN image LIKE 'https://avatars%.githubusercontent.com/%' THEN 'github' ELSE 'google' END
WHERE image LIKE 'https://avatars%.githubusercontent.com/%' OR image LIKE 'https://%.googleusercontent.com/%';
--> statement-breakpoint
-- Existing sessions have no proof of a recent provider sign-in.
ALTER TABLE "session" ADD COLUMN "oauthAt" timestamp;
--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "oauthAt" SET DEFAULT now();
--> statement-breakpoint
CREATE TABLE "password_credential" (
  "userId" text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  digest text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "login_limit" (
  bucket text PRIMARY KEY, attempts integer NOT NULL, expires timestamp NOT NULL
);
--> statement-breakpoint
CREATE INDEX login_expiration ON login_limit(expires);
