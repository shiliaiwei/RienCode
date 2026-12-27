import { limitRequest } from "@/lib/request-limit";
import { cookies } from "next/headers";
import { and, eq, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { accounts, users, credentials, sessions } from "@/lib/db/schema";
import { assertSameOrigin, readJsonBody } from "@/lib/security";
import { displayName } from "@/lib/identity";
import { defaultUsername } from "@/lib/usernames";
import { readPrivacy } from "@/lib/privacy";
import { profileColor } from "@/lib/profile-color";
import { defaults, profileFields } from "@/lib/settings";
import { planUpdate } from "@/lib/settings-update";
import { sessionCookie } from "@/lib/auth-session";

const headers = { "Cache-Control": "private, no-store" };
const fail = (status: number, message: string) =>
  Response.json({ saved: false, message }, { status, headers });
export async function GET(req: Request) {
  try { return await handleGET(req); }
  catch { return Response.json({ saved: false, message: "Service temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } }); }
}
async function handleGET(req: Request) {
  const uid = (await auth())?.user?.id;
  if (!uid) return fail(401, "Sign in again.");
  if (!db) return fail(503, "Account unavailable.");
  const limited = await limitRequest(db, uid, "settings", 90);
  if (limited) return limited;
  const view = new URL(req.url).searchParams.get("view");
  const [me] = await db.select().from(users).where(eq(users.id, uid));
  if (!me) return fail(404, "Account unavailable.");
  const username = me.username || (await defaultUsername(db, uid));
  if (view === "dashboard" || view === "shell") {
    const mode = me.preferences?.mode,
      lang = me.preferences?.lang;
    if (view === "dashboard" && !me.dashboardIdentity)
      return Response.json({ mode, lang }, { headers });
    return Response.json(
      {
        name: displayName(me.name, username),
        username,
        image: me.image,
        level: me.level,
        mode,
        lang,
        ...(view !== "dashboard" || me.dashboardProgress ? { xp: me.xp } : {}),
      },
      { headers },
    );
  }
  const token = (await cookies()).get(sessionCookie.name)?.value;
  const [security] = await db
    .select({
      provider: accounts.provider,
      hasPassword: sql<boolean>`${credentials.userId} is not null`,
      fresh: sql<boolean>`${sessions.oauthAt}>now()-interval '15 minutes' and ${users.emailVerified}>now()-interval '15 minutes'`,
    })
    .from(users)
    .leftJoin(accounts, eq(users.id, accounts.userId))
    .leftJoin(credentials, eq(users.id, credentials.userId))
    .leftJoin(
      sessions,
      and(
        eq(users.id, sessions.userId),
        eq(sessions.sessionToken, token ?? ""),
      ),
    )
    .where(eq(users.id, uid))
    .limit(1);
  return Response.json(
    {
      ...Object.fromEntries(profileFields.map(([key]) => [key, me[key] ?? ""])),
      username,
      ...readPrivacy(me),
      image: me.image ?? "",
      providerImage: me.providerImage,
      photoProvider: me.photoProvider,
      email: me.email,
      provider: security.provider,
      hasPassword: security.hasPassword,
      canSetPassword: !!security.fresh,
      leagueAlias: me.leagueAlias ?? "",
      leagueCity: me.leagueCity ?? "",
      leagueSchool: me.leagueSchool ?? "",
      preferences: {
        ...(me.preferences ?? defaults),
        profileColor: profileColor(me.preferences?.profileColor),
      },
      hasPreferences: !!me.preferences,
      usage: me.settingsUsage,
      revision: me.settingsRevision,
      owner: uid,
    },
    { headers },
  );
}

export async function POST(req: Request) {
  try { return await handlePOST(req); }
  catch { return Response.json({ saved: false, message: "Service temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } }); }
}
async function handlePOST(req: Request) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  const uid = (await auth())?.user?.id;
  if (!uid) return fail(401, "Sign in again.");
  if (!db) return fail(503, "Account unavailable.");
  const limited = await limitRequest(db, uid, "settings", 90);
  if (limited) return limited;
  const body = await readJsonBody(req);
  if (!body) return fail(400, "Invalid settings.");
  const [me] = await db.select().from(users).where(eq(users.id, uid));
  const stale = () => fail(409, "Settings changed. Reopen to refresh.");
  if (!me || body.owner !== uid || body.revision !== me.settingsRevision)
    return stale();
  const plan = planUpdate(me, body, Date.now());
  if (!plan) return fail(400, "Check your changes and try again.");
  if (plan.limited)
    return fail(429, "Change limit reached for " + plan.limited + ".");
  const { patch } = plan;
  const handle = patch.username?.toLowerCase();
  const update = db
    .update(users)
    .set(patch)
    .where(
      and(
        eq(users.id, uid),
        eq(users.settingsRevision, me.settingsRevision),
        body.image === "provider" && me.providerImage
          ? eq(users.providerImage, me.providerImage)
          : undefined,
        handle
          ? sql`not exists (select 1 from "user" other where lower(other.username)=${handle} and other.id<>${uid})`
          : undefined,
      ),
    )
    .returning({ id: users.id });
  if (handle) {
    const [, changed] = await db.batch([
      db.execute(sql`select pg_advisory_xact_lock(hashtext(${handle}))`),
      update,
    ]);
    if (!changed.length)
      return fail(
        409,
        "Username taken or settings changed. Reopen to refresh.",
      );
  } else if (!(await update).length) return stale();
  return Response.json(
    {
      saved: true,
      usage: patch.settingsUsage,
      revision: patch.settingsRevision,
      image: patch.image,
      league:
        patch.leagueAlias !== undefined
          ? {
              leagueAlias: patch.leagueAlias ?? "",
              leagueCity: patch.leagueCity ?? "",
              ...(patch.leagueSchool !== undefined
                ? { leagueSchool: patch.leagueSchool ?? "" }
                : {}),
            }
          : undefined,
    },
    { headers },
  );
}
