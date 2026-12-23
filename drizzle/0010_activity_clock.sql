CREATE TABLE IF NOT EXISTS activity_clock (
  "userId" text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  "lastAt" timestamp NOT NULL,
  credit integer NOT NULL DEFAULT 0
);
