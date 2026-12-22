import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db, hasDatabase } from "@/lib/db";
import { assertSameOrigin } from "@/lib/security";
export async function POST(req: Request) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  const session = await auth();
  if (!session?.user?.id || !hasDatabase || !db)
    return NextResponse.json({ saved: false }, { status: 401 });
  const day = new Date().toISOString().slice(0, 10);
  const result = await db.execute(sql`
 WITH earned AS (
 INSERT INTO daily_practice(id,"userId",day,completed,"xpEarned")
 VALUES (${crypto.randomUUID()},${session.user.id},${day},true,5)
 ON CONFLICT ("userId",day) DO UPDATE SET completed=true,"xpEarned"=5
 WHERE NOT daily_practice.completed RETURNING "userId"),
 logged AS (INSERT INTO learning_activity (id,"userId",target,action)
 SELECT ${crypto.randomUUID()},"userId",'/daily','daily' FROM earned)
 UPDATE "user" SET xp=xp+5,level=((xp+5)/100)+1,streak=streak+1
 WHERE id IN (SELECT "userId" FROM earned) RETURNING id`);
  return NextResponse.json({ saved: true, already: !result.rows.length });
}
