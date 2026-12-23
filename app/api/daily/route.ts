import { sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { assertSameOrigin, readJsonBody } from "@/lib/security";
import { dailyAwardQuery, validDailyCode, dailyDay, streakQuery } from "@/lib/daily";
import { limitRequest } from "@/lib/request-limit";
const reply = (data: object, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(req: Request) {
  try { return await handlePOST(req); }
  catch { return Response.json({ saved: false, message: "Service temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } }); }
}
async function handlePOST(req: Request) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  const uid = (await auth())?.user?.id;
  if (!uid) return reply({ saved: false }, 401);
  if (!db) return reply({ saved: false }, 503);
  const limited = await limitRequest(db, uid, "daily", 40);
  if (limited) return limited;
  const body = await readJsonBody(req, 92000);
  if (!body || Object.keys(body).length !== 1 || !validDailyCode(body.code))
    return reply({ saved: false, message: "Write both a non-empty heading and a paragraph." }, 400);
  const result = await db.execute(dailyAwardQuery(uid));
  return reply({ saved: true, already: !result.rows.length, ...result.rows[0] });
}

export async function GET() {
  try {
    const uid = (await auth())?.user?.id;
    if (!uid) return reply({ saved: false }, 401);
    if (!db) return reply({ saved: false }, 503);
    const limited = await limitRequest(db, uid, "daily", 40);
    if (limited) return limited;
    const { rows: [row] } = await db.execute(sql`SELECT EXISTS (
      SELECT 1 FROM daily_practice WHERE "userId"=${uid} AND day=${dailyDay}::text AND completed
    ) AS completed, ${dailyDay}::text AS day, ${streakQuery(uid)} AS streak`);
    return reply({ saved: true, ...row });
  } catch { return reply({ saved: false }, 503); }
}
