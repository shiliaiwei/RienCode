import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { auth } from "@/auth";
import { db, hasDatabase } from "@/lib/db";
import { progress, users } from "@/lib/db/schema";
import { assertSameOrigin, readJsonBody } from "@/lib/security";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in to save progress." }, { status: 401 });
  if (!hasDatabase || !db) return NextResponse.json({ progress: [], saved: false, reason: "DATABASE_URL missing" });
  const rows = await db.select().from(progress).where(eq(progress.userId, session.user.id));
  return NextResponse.json({ progress: rows, saved: true });
}
export async function POST(req: Request) {
  const csrf = assertSameOrigin(req); if (csrf) return csrf;
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in to save progress." }, { status: 401 });
  const body = await readJsonBody(req);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const lessonId = typeof body.lessonId === "string" ? body.lessonId : "";
  if (!/^(html|css|javascript)-[a-z0-9-]{1,60}$/.test(lessonId)) return NextResponse.json({ error: "Invalid lesson." }, { status: 400 });
  const xp = 10; // server-fixed, client XP never trusted
  const savedCode = typeof body.savedCode === "string" ? body.savedCode.slice(0, 20000) : null;
  if (!hasDatabase || !db) return NextResponse.json({ saved: false, reason: "DATABASE_URL missing", lessonId, xp });
  const existing = await db.select().from(progress).where(and(eq(progress.userId, session.user.id), eq(progress.lessonId, lessonId))).limit(1);
  const firstTime = existing.length === 0 || !existing[0].completed;
  await db.insert(progress).values({ userId: session.user.id, lessonId, completed: true, score: 100, xpEarned: xp, savedCode })
    .onConflictDoUpdate({ target: [progress.userId, progress.lessonId], set: { completed: true, score: 100, xpEarned: xp, savedCode, updatedAt: new Date() } });
  if (firstTime) {
    const [u] = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
    if (u) await db.update(users).set({ xp: u.xp + xp, level: Math.floor((u.xp + xp) / 100) + 1 }).where(eq(users.id, session.user.id));
  }
  return NextResponse.json({ saved: true, lessonId, xp, firstTime });
}
