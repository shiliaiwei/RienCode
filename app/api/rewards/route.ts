import { auth } from "@/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { assertSameOrigin, readJsonBody } from "@/lib/security";
import { cities } from "@/lib/league";

export async function POST(req: Request) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  const uid = (await auth())?.user?.id;
  if (!uid) return Response.json({ saved: false }, { status: 401 });
  if (!db) return Response.json({ saved: false }, { status: 503 });
  const b = await readJsonBody(req, 2000);
  const invalid = () => Response.json({ saved: false }, { status: 400 });
  if (!b) return invalid();
  if (b.action === "join" || b.action === "leave") {
    const clean = (s: unknown) =>
      typeof s === "string"
        ? s.normalize("NFC").trim().replace(/\s+/gu, " ")
        : "";
    const alias = clean(b.alias),
      city = clean(b.city),
      school = clean(b.school);
    const join = b.action === "join";
    if (
      join &&
      (!cities.includes(city) ||
        !/^[-\p{L}\p{M}\p{N}_ ]{2,24}$/u.test(alias) ||
        !/^[-\p{L}\p{M}\p{N} .'&()]{0,80}$/u.test(school))
    )
      return invalid();
    const updated = await db
      .update(users)
      .set({
        leagueAlias: join ? alias : null,
        leagueCity: join ? city : null,
        leagueSchool: join && school ? school : null,
      })
      .where(eq(users.id, uid))
      .returning({ id: users.id });
    return Response.json({ saved: !!updated.length });
  }
  return invalid();
}
