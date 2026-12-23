import { sql } from "drizzle-orm";
import { users } from "./db/schema";
import { avatars } from "./settings";

// Only consume fields from Auth.js's provider callback, never the settings body.
export function signInPhoto(
  provider?: string,
  profile?: { picture?: unknown; avatar_url?: unknown },
) {
  const url =
    provider === "google"
      ? profile?.picture
      : provider === "github"
        ? profile?.avatar_url
        : null;
  if (typeof url !== "string" || url.length > 2048) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port ||
        (provider === "google" ? !parsed.hostname.endsWith(".googleusercontent.com") :
         provider === "github" ? parsed.hostname !== "avatars.githubusercontent.com" : true)) return null;
  } catch { return null; }
  return {
    providerImage: url,
    photoProvider: provider,
    // Evaluate against the current row so a concurrent avatar selection wins.
    image: sql<string>`CASE WHEN ${users.image} IN ${avatars.map((a) => a.src)}
       THEN ${users.image} ELSE ${url} END`,
  };
}
