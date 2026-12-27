import { validUsername } from "./identity";
import { isProfileColor, profileColor } from "./profile-color";
import { provinces } from "./league";
import { validTags, validSchool } from "./profile-options";
import { privacyKeys } from "./privacy";
import {
  avatars,
  charge,
  defaults,
  goals,
  isTheoryTheme,
  profileFields,
  type Group,
} from "./settings";
import type { users } from "./db/schema";

type Account = typeof users.$inferSelect;
export function planUpdate(
  me: Account,
  body: Record<string, unknown>,
  now: number,
) {
  const patch: Partial<Account> = {};
  const groups = new Set<Group>();
  const keys = new Set<string>(["revision", "owner"]);
  let sharingOff = true;
  for (const [key, , max] of profileFields) {
    keys.add(key);
    if (!Object.hasOwn(body, key)) continue;
    const raw = body[key];
    if (typeof raw !== "string" || raw.length > max || raw.includes("\0"))
      return null;
    const value = raw.trim();
    if (key === "username" && !validUsername(value)) return null;
    if (key === "name" && value.includes("@")) return null;
    if (value === (me[key] ?? "")) continue;
    if (key === "location" && value && !provinces.includes(value)) return null;
    if (
      (key === "skills" || key === "interests" || key === "toolstack") &&
      value &&
      !validTags(key, value)
    )
      return null;
    patch[key] = value || null;
    groups.add(key === "username" ? "username" : "profile");
  }
  for (const key of privacyKeys) {
    keys.add(key);
    if (!Object.hasOwn(body, key)) continue;
    const value = body[key];
    if (typeof value !== "boolean") return null;
    if (value === me[key]) continue;
    if (value) sharingOff = false;
    patch[key] = value;
    groups.add("privacy");
  }
  keys.add("image");
  if (Object.hasOwn(body, "image")) {
    // A reset resolves only the signed-in user's provider image on the server.
    const path =
      body.image === "provider"
        ? me.providerImage
        : avatars.find((a) => a.src === body.image)?.src;
    if (!path) return null;
    if (path !== me.image) {
      patch.image = path;
      groups.add("photo");
    }
  }
  keys.add("preferences");
  if (Object.hasOwn(body, "preferences")) {
    const p = body.preferences;
    if (!p || typeof p !== "object" || Array.isArray(p)) return null;
    if (Object.keys(p).some((key) => !Object.hasOwn(defaults, key)))
      return null;
    const {
      mode,
      goal,
      sound,
      notify,
      lang,
      theoryTheme = me.preferences?.theoryTheme ?? "Brand",
      profileColor: color = profileColor(me.preferences?.profileColor),
    } = p as Record<string, unknown>;
    if (
      !isProfileColor(color) ||
      !isTheoryTheme(theoryTheme) ||
      (mode !== "light" && mode !== "dark") ||
      (lang !== "en" && lang !== "kh") ||
      typeof goal !== "number" ||
      !goals.includes(goal) ||
      typeof sound !== "boolean" ||
      typeof notify !== "boolean"
    )
      return null;
    const prefs = {
      profileColor: profileColor(color),
      theoryTheme,
      mode,
      goal,
      sound,
      notify,
      lang,
    } as const;
    if (
      !me.preferences ||
      Object.keys(defaults).some(
        (k) =>
          prefs[k as keyof typeof prefs] !==
          me.preferences?.[k as keyof typeof prefs],
      )
    ) {
      patch.preferences = prefs;
      groups.add("preferences");
    }
  }
  keys.add("leagueSchool");
  if (Object.hasOwn(body, "leagueSchool")) {
    const school = body.leagueSchool;
    if (
      Object.hasOwn(body, "league") ||
      typeof school !== "string" ||
      !validSchool(school)
    )
      return null;
    if (school !== (me.leagueSchool ?? "")) {
      patch.leagueSchool = school || null;
      groups.add("profile");
    }
  }
  keys.add("league");
  if (Object.hasOwn(body, "league")) {
    const p = body.league;
    if (!p || typeof p !== "object" || Array.isArray(p)) return null;
    const clean = (s: unknown) =>
      typeof s === "string"
        ? s.normalize("NFC").trim().replace(/\s+/gu, " ")
        : null;
    if (
      Object.keys(p).some((key) => !["alias", "city", "school"].includes(key))
    )
      return null;
    const { alias, city, school } = p as Record<string, unknown>;
    const a = clean(alias),
      c = clean(city),
      s = school === undefined ? "" : clean(school);
    if (a === null || c === null || s === null) return null;
    if (
      (a || c || s) &&
      ((!provinces.includes(c) && c !== me.leagueCity) ||
        !/^[-\p{L}\p{M}\p{N}_ ]{2,24}$/u.test(a) ||
        (!validSchool(s) && s !== me.leagueSchool))
    )
      return null;
    if (
      (a || null) !== me.leagueAlias ||
      (c || null) !== me.leagueCity ||
      (school !== undefined && (s || null) !== me.leagueSchool)
    ) {
      patch.leagueAlias = a || null;
      patch.leagueCity = c || null;
      // Older clients send the institution along with league details.
      if (school !== undefined && (s || null) !== me.leagueSchool) {
        patch.leagueSchool = s || null;
        if (s) groups.add("profile");
      }
      groups.add("league");
    }
  }
  if (Object.keys(body).some((k) => !keys.has(k)) || !groups.size) return null;
  let usage = me.settingsUsage;
  for (const group of groups) {
    const next = charge(
      usage,
      group,
      now,
      (group === "privacy" && sharingOff) ||
        (group === "league" && !patch.leagueAlias),
    );
    if (!next) return { limited: group } as const;
    usage = next;
  }
  return {
    patch: {
      ...patch,
      settingsUsage: usage,
      settingsRevision: me.settingsRevision + 1,
    },
  } as const;
}
