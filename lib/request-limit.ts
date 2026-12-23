import type { db } from "./db";
import { reserve } from "./login-limit";

// Shared, database-backed limit (rather than a per-function-instance counter).
// Keep the normal autosave cadence and page navigation well below the ceiling.
export async function limitRequest(database: NonNullable<typeof db>, user: string, scope: string, max: number) {
  try {
    const slot = await reserve(database, "api:" + scope + ":" + user, max);
    if (!slot.retry) return null;
    return Response.json({ saved: false, message: "Too many requests. Try again shortly." }, {
      status: 429, headers: { "Retry-After": String(slot.retry), "Cache-Control": "private, no-store" },
    });
  } catch {
    return Response.json({ saved: false, message: "Service temporarily unavailable." }, {
      status: 503, headers: { "Cache-Control": "private, no-store" },
    });
  }
}
