import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const force = process.argv.includes("--force");
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.log("[migrate] DATABASE_URL not set, skipping migrations.");
  process.exit(0);
}

if (!process.env.VERCEL && !force) {
  console.log("[migrate] Not a Vercel build, skipping migrations. Use npm run db:migrate to run manually.");
  process.exit(0);
}

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const migrationsFolder = join(projectRoot, "drizzle");

try {
  console.log("[migrate] Applying Drizzle migrations to Neon...");
  const db = drizzle(neon(databaseUrl));
  await migrate(db, { migrationsFolder });
  console.log("[migrate] Migrations complete.");
} catch (error) {
  console.error("[migrate] Migration failed:", error instanceof Error ? error.message : error);
  process.exit(1);
}
