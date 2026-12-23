import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { accounts, users } from "@/lib/db/schema";
import { assertSameOrigin, readJsonBody } from "@/lib/security";
import { displayName, validUsername } from "@/lib/identity";
import { claimUsername, defaultUsername } from "@/lib/usernames";
import { privacyKeys } from "@/lib/privacy";

export async function GET(req: Request) {
  const uid = (await auth())?.user?.id;
  if (!uid) return NextResponse.json({ saved: false }, { status: 401 });
  if (!db) return NextResponse.json({ saved: false }, { status: 503 });
  const {
    name,
    username,
    image,
    xp,
    level,
    isPublic,
    showCollection,
    showInRankings,
    showRegion,
    dashboardIdentity,
    dashboardActivity,
    dashboardProgress,
  } = users;
  const view = new URL(req.url).searchParams.get("view");
  const headers = { "Cache-Control": "private, no-store" };
  if (view === "dashboard" || view === "shell") {
    const [me] = await db
      .select({
        name,
        username,
        image,
        level,
        xp,
        dashboardIdentity,
        dashboardProgress,
      })
      .from(users)
      .where(eq(users.id, uid))
      .limit(1);
    if (!me) return NextResponse.json({ saved: false }, { status: 404 });
    if (view === "dashboard" && !me.dashboardIdentity)
      return NextResponse.json({}, { headers });
    const handle = me.username || (await defaultUsername(db, uid));
    return NextResponse.json(
      {
        name: displayName(me.name, handle),
        username: handle,
        image: me.image,
        level: me.level,
        ...(view !== "dashboard" || me.dashboardProgress ? { xp: me.xp } : {}),
      },
      { headers },
    );
  }
  const [account] = await db
    .select({
      name,
      username,
      xp,
      level,
      isPublic,
      showCollection,
      showInRankings,
      showRegion,
      dashboardIdentity,
      dashboardProgress,
      dashboardActivity,
      provider: accounts.provider,
    })
    .from(users)
    .leftJoin(accounts, eq(users.id, accounts.userId))
    .where(eq(users.id, uid))
    .limit(1);
  if (!account) return NextResponse.json({ saved: false }, { status: 404 });
  account.username ||= await defaultUsername(db, uid);
  return NextResponse.json(account, { headers });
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
      patch[k] = v || null;
    }
  }
  for (const key of privacyKeys) {
    if (!Object.hasOwn(body, key)) continue;
    if (typeof body[key] !== "boolean")
      return NextResponse.json({ saved: false }, { status: 400 });
    patch[key] = body[key];
  }
  const uid = session.user.id;
  if (Object.hasOwn(body, "username")) {
    const username =
      typeof body.username === "string" ? body.username.trim() : "";
    if (!validUsername(username))
      return NextResponse.json(
        { saved: false, reason: "invalid-username" },
        { status: 400 },
      );
    if (!(await claimUsername(db, uid, username, patch)))
      return NextResponse.json(
        { saved: false, reason: "username-taken" },
        { status: 409 },
      );
    return NextResponse.json({ saved: true, username });
  }
  if (Object.keys(patch).length)
    await db.update(users).set(patch).where(eq(users.id, uid));
  return NextResponse.json({ saved: true });
}
