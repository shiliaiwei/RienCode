-- A single account can claim through its current level, including any
-- earlier unclaimed badges. Existing XP and membership stay unchanged.
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "claimedLevel" integer DEFAULT 0 NOT NULL;
