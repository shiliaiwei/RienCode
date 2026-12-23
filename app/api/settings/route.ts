import { NextResponse } from "next/server";
import { and, eq, ne, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db, hasDatabase } from "@/lib/db";
import { accounts, users } from "@/lib/db/schema";
import { assertSameOrigin, readJsonBody } from "@/lib/security";
export async function GET() {
  const uid = (await auth())?.user?.id;
  if (!uid) return NextResponse.json({ saved: false }, { status: 401 });
  if (!db) return NextResponse.json({ saved: false }, { status: 503 });
  const { name, username, xp, level, isPublic, showCollection } = users;
  const [account] = await db
    .select({
      name,
      username,
      xp,
      level,
      isPublic,
      showCollection,
      provider: accounts.provider,
    })
    .from(users)
    .leftJoin(accounts, eq(users.id, accounts.userId))
    .where(eq(users.id, uid))
    .limit(1);
  if (!account) return NextResponse.json({ saved: false }, { status: 404 });
  return NextResponse.json(account, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
const clean = (v: unknown, n: number) =>
  typeof v === "string" ? v.trim().slice(0, n) : undefined;
export async function POST(req: Request) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  const session = await auth();
  const body = await readJsonBody(req);
  if (!body) return NextResponse.json({ saved: false }, { status: 400 });
  if (!session?.user?.id)
    return NextResponse.json(
      { saved: false, reason: "signed-out" },
      { status: 401 },
    );
  if (!db) return NextResponse.json({ saved: false }, { status: 503 });
  const patch: Record<string, unknown> = {};
  const fields: [string, number][] = [
    ["name", 80],
    ["username", 40],
    ["location", 80],
    ["summary", 500],
    ["socials", 500],
    ["interests", 300],
    ["skills", 300],
    ["toolstack", 300],
    ["certifications", 500],
  ];
  for (const [k, n] of fields) {
    const v = clean(body[k], n);
    if (v !== undefined) {
      if (k === "username" && v && !/^[a-zA-Z0-9_-]{3,40}$/.test(v))
        return NextResponse.json({ saved: false }, { status: 400 });
      patch[k] = v || null;
    }
  }
  for (const key of ["isPublic", "showCollection"] as const) {
    if (!Object.hasOwn(body, key)) continue;
    if (typeof body[key] !== "boolean")
      return NextResponse.json({ saved: false }, { status: 400 });
    patch[key] = body[key];
  }
  if (
    typeof patch.username === "string" &&
    patch.username &&
    hasDatabase &&
    db
  ) {
    const [taken] = await db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          sql`lower(${users.username}) = ${patch.username.toLowerCase()}`,
          ne(users.id, session.user.id),
        ),
      )
      .limit(1);
    if (taken)
      return NextResponse.json(
        { saved: false, reason: "username-taken" },
        { status: 409 },
      );
  }
  if (Object.keys(patch).length && hasDatabase && db)
    await db.update(users).set(patch).where(eq(users.id, session.user.id));
  return NextResponse.json({ saved: true, username: patch.username });
}
