import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { auth } from "@/auth";
import { db, hasDatabase } from "@/lib/db";
import { progress, users } from "@/lib/db/schema";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in to save progress." }, { status: 401 });
  if (!hasDatabase || !db) return NextResponse.json({ progress: [], saved: false, reason: "DATABASE_URL missing" });
  const rows = await db.select().from(progress).where(eq(progress.userId, session.user.id));
  return NextResponse.json({ progress: rows, saved: true });
}
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in to save progress." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const lessonId = String(body.lessonId ?? "html-01-introduction");
  const xp = Math.max(0, Math.min(100, Number(body.xp ?? 10)));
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
