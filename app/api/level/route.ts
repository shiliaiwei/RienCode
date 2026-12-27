import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { assertSameOrigin, readJsonBody } from "@/lib/security";
import { limitRequest } from "@/lib/request-limit";
import { claimLevelQuery, validClaim } from "@/lib/level-claim";

function reply(status: number, claimedLevel?: number) {
  return Response.json(
    { saved: status === 200, claimedLevel },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function POST(req: Request) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  try {
    const uid = (await auth())?.user?.id;
    if (!uid) return reply(401);
    if (!db) return reply(503);
    const limited = await limitRequest(db, uid, "level", 40);
    if (limited) return limited;
    const body = await readJsonBody(req, 512);
    if (!validClaim(body, uid)) return reply(400);
    const {
      rows: [updated],
    } = await db.execute(claimLevelQuery(uid, body.level));
    if (updated) return reply(200, Number(updated.claimedLevel));

    // An earlier request may have succeeded even if the response was lost.
    const [current] = await db
      .select({ level: users.level, claimed: users.claimedLevel })
      .from(users)
      .where(eq(users.id, uid));
    return current?.level === body.level && current.claimed === body.level
      ? reply(200, current.claimed)
      : reply(409);
  } catch {
    return reply(503);
  }
}
