"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@cloudflare/kumo";
import {
  ArrowUpRight,
  Camera,
  Check,
  Key,
  ShieldCheck,
  SignOut,
  SlidersHorizontal,
  Trophy,
  UserCircle,
} from "@phosphor-icons/react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { cities } from "@/lib/league";
import {
  avatars,
  budget,
  goals,
  profileFields,
  type Settings,
  type Group,
  type Usage,
} from "@/lib/settings";
import { privacyChanges, type Preference } from "@/lib/privacy";
import { LoadingLine } from "./LearningUI";

const panels = [
  ["profile", "Profile", UserCircle],
  ["photo", "Photo", Camera],
  ["privacy", "Privacy", ShieldCheck],
  ["league", "League", Trophy],
  ["preferences", "Preferences", SlidersHorizontal],
  ["password", "Security", Key],
] as const;
type Panel = (typeof panels)[number][0];
const visibility = [
  ["isPublic", "Public profile"],
  ["showInRankings", "Leaderboard"],
  ["showRegion", "Location and regional rankings"],
  ["showCollection", "Public collection"],
  ["dashboardIdentity", "Name, level and photo"],
  ["dashboardProgress", "Progress, score and streak"],
  ["dashboardActivity", "Activity and study time"],
] as const;
function date(ms: number) {
  return new Date(ms).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
function Limit({
  group,
  usage,
  now,
}: {
  group: Group;
  usage: Usage;
  now: number;
}) {
  const { left, max, days, reset, last } = budget(group, usage, now);
  return (
    <div className="pref-limit">
      <span>
        {group === "username"
          ? "Username · "
          : group === "profile"
            ? "Details · "
            : ""}
        {left} of {max} left · {days === 1 ? "24 hours" : "30 days"}
      </span>
      {last && <span>Last change {date(last)}</span>}
      {reset && <span>Resets {date(reset)}</span>}
    </div>
  );
}

function Toggle({
  label,
  value,
  change,
  disabled,
}: {
  label: string;
  value: boolean;
  change: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="pref-toggle"
      role="switch"
      aria-checked={value}
      disabled={disabled}
      onClick={() => change(!value)}
    >
      {label}
      <i aria-hidden />
    </button>
  );
}

export default function SettingsForm() {
  const [saved, setSaved] = useState<Settings>();
  const [error, setError] = useState(false);
  useEffect(() => {
    const request = new AbortController();
    async function load() {
      const res = await fetch("/api/settings", {
        cache: "no-store",
        signal: request.signal,
      });
      if (!res.ok) throw Error();
      const data: Settings & { hasPreferences: boolean } = await res.json();
      if (!data.hasPreferences) {
        try {
          const old = JSON.parse(
            localStorage.getItem("riencode:settings") || "{}",
          );
          data.preferences = {
            mode:
              document.documentElement.dataset.mode === "light"
                ? "light"
                : "dark",
            lang: old.lang === "kh" ? "kh" : "en",
            goal: goals.includes(Number(old.goal)) ? Number(old.goal) : 10,
            sound: localStorage.getItem("practice-muted") !== "1",
            notify: old.notify !== false,
          };
        } catch {}
      }
      setSaved(data);
    }
    void load().catch(() => {
      if (!request.signal.aborted) setError(true);
    });
    return () => request.abort();
  }, []);
  if (error)
    return (
      <p className="pref-loading" role="alert">
        Could not load settings. Close and retry.
      </p>
    );
  if (!saved)
    return (
      <div className="pref-loading">
        <LoadingLine label="Loading settings…" />
      </div>
    );
  return <Editor saved={saved} onSave={setSaved} />;
}

function Editor({
  saved,
  onSave,
}: {
  saved: Settings;
  onSave: (value: Settings) => void;
}) {
  const router = useRouter();
  const [panel, select] = useState<Panel>(() => {
    if (location.hash === "#privacy") return "privacy";
    try {
      if (sessionStorage.getItem("rc-security")) return "password";
    } catch {}
    return "profile";
  });
  const [draft, edit] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [message, say] = useState("");
  const [now, setNow] = useState(Date.now);
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try {
      sessionStorage.removeItem("rc-security");
    } catch {}
    const timer = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(timer);
  }, []);
  function change(patch: Partial<Settings>) {
    say("");
    edit((d) => ({ ...d, ...patch }));
  }
  function choose(next: Panel) {
    select(next);
    say("");
    scroll.current?.scrollTo(0, 0);
  }
  const prefs = draft.preferences;
  function pref(patch: Partial<typeof prefs>) {
    change({ preferences: { ...prefs, ...patch } });
  }
  const update: Partial<Settings> = {};
  if (panel === "profile") {
    for (const [key] of profileFields)
      if (draft[key].trim() !== saved[key]) update[key] = draft[key].trim();
  }
  if (panel === "privacy") Object.assign(update, privacyChanges(saved, draft));
  if (panel === "photo" && draft.image !== saved.image)
    update.image = draft.image;
  if (
    panel === "preferences" &&
    Object.keys(prefs).some(
      (k) =>
        prefs[k as keyof typeof prefs] !==
        saved.preferences[k as keyof typeof prefs],
    )
  )
    update.preferences = prefs;
  if (
    panel === "league" &&
    (["leagueAlias", "leagueCity", "leagueSchool"] as const).some(
      (key) => draft[key] !== saved[key],
    )
  ) {
    update.leagueAlias = draft.leagueAlias.trim();
    update.leagueCity = draft.leagueCity.trim();
    update.leagueSchool = draft.leagueSchool.trim();
  }
  const { left } = budget(panel, saved.usage, now);
  const first = !saved.hasPassword;
  const security = panel === "password";
  const blocked = security && first && !saved.canSetPassword;
  const changed = security || Object.keys(update).length > 0;
  const removing =
    panel === "league" &&
    !draft.leagueAlias &&
    !draft.leagueCity &&
    !draft.leagueSchool;
  const disabled =
    busy ||
    !changed ||
    blocked ||
    (!left && panel !== "profile" && panel !== "privacy" && !removing);
  const picture = draft.image;
  const providerLabel = saved.photoProvider === "github" ? "GitHub" : "Google";
  const selected = avatars.find((a) => a.src === picture);
  const submit = security
    ? first
      ? "Set password"
      : "Change password"
    : panel === "photo"
      ? "Save photo"
      : panel === "league"
        ? removing
          ? "Leave league"
          : saved.leagueCity
            ? "Update league"
            : "Join league"
        : "Save changes";
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    const form = event.currentTarget;

    const payload: Record<string, unknown> = security
      ? Object.fromEntries(new FormData(form))
      : panel === "league"
        ? {
            league: {
              alias: update.leagueAlias,
              city: update.leagueCity,
              school: update.leagueSchool,
            },
          }
        : update;
    if (security && payload.password !== payload.confirm) {
      say("Passwords don’t match.");
      return;
    }
    setBusy(true);
    say("");
    try {
      const response = await fetch(
        security ? "/api/settings/password" : "/api/settings",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            ...(panel === "photo" && draft.image === saved.providerImage
              ? { image: "provider" }
              : {}),
            revision: saved.revision,
            owner: saved.owner,
          }),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        say(result.message || "Changes weren’t saved.");
        return;
      }
      const patch = {
        ...update,
        ...(result.league ?? {}),
        usage: result.usage,
        revision: result.revision,
        ...(result.image ? { image: result.image } : {}),
        ...(security ? { hasPassword: true } : {}),
      };
      onSave({ ...saved, ...patch });
      edit((d) => ({ ...d, ...patch }));
      setNow(Date.now());
      if (security) form.reset();
      if (panel === "preferences") {
        document.documentElement.dataset.mode = prefs.mode;
        try {
          localStorage.setItem("riencode:mode", prefs.mode);
          localStorage.setItem("practice-muted", prefs.sound ? "0" : "1");
        } catch {}
      }
      say(security ? "Password saved. Other sessions signed out." : "Saved");
      window.dispatchEvent(new Event("riencode:account"));
      router.refresh();
    } catch {
      say("Could not save. Check your connection.");
    } finally {
      setBusy(false);
    }
  }
  const limit = (group: Group) => (
    <Limit group={group} usage={saved.usage} now={now} />
  );
  function permission([key, label]: readonly [Preference, string]) {
    const child = ["showInRankings", "showRegion", "showCollection"].includes(
      key,
    );
    return (
      <Toggle
        key={key}
        label={label}
        value={draft[key]}
        change={(v) => change({ [key]: v })}
        disabled={
          (!left && !draft[key]) || (child && !draft.isPublic && !draft[key])
        }
      />
    );
  }
  return (
    <div className="pref-layout">
      <nav aria-label="Settings sections">
        {panels.map(([key, label, Icon]) => (
          <button
            type="button"
            key={key}
            disabled={busy}
            aria-pressed={key === panel}
            onClick={() => choose(key)}
          >
            <Icon size={19} />
            {label}
          </button>
        ))}
        <button
          type="button"
          className="pref-exit"
          disabled={busy}
          onClick={() => signOut({ redirectTo: "/" })}
        >
          <SignOut size={19} />
          Sign out
        </button>
      </nav>
      <form onSubmit={save}>
        <div className="pref-page" ref={scroll}>
          <fieldset
            disabled={busy || (!left && panel === "preferences")}
            key={panel}
          >
            {panel === "profile" && (
              <>
                <div className="pref-identity">
                  {saved.image ? (
                    <img
                      src={saved.image}
                      referrerPolicy="no-referrer"
                      alt="Current avatar"
                    />
                  ) : (
                    <UserCircle size={48} />
                  )}
                  <div>
                    <strong>{saved.name || saved.username}</strong>
                    <span>@{saved.username}</span>
                  </div>
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => choose("photo")}
                  >
                    <Camera size={16} />
                    Change photo
                  </Button>
                </div>
                <div className="pref-quotas">
                  {limit("profile")}
                  {limit("username")}
                </div>
                <div className="pref-fields">
                  {profileFields.map(([key, label, max]) => (
                    <label
                      key={key}
                      className={
                        key === "summary" || key === "location"
                          ? "pref-wide"
                          : ""
                      }
                    >
                      {label}
                      {key === "summary" ? (
                        <textarea
                          maxLength={max}
                          rows={2}
                          value={draft[key]}
                          disabled={!left}
                          onChange={(e) => change({ summary: e.target.value })}
                        />
                      ) : (
                        <input
                          aria-label={label}
                          value={draft[key]}
                          autoComplete="off"
                          maxLength={max}
                          required={key === "username"}
                          disabled={
                            key === "username"
                              ? !budget("username", saved.usage, now).left
                              : !left
                          }
                          pattern={
                            key === "username"
                              ? "[a-zA-Z0-9_\\-]{3,40}"
                              : key === "name"
                                ? "[^@]*"
                                : undefined
                          }
                          onChange={(e) => change({ [key]: e.target.value })}
                        />
                      )}
                    </label>
                  ))}
                </div>
              </>
            )}
            {panel === "photo" && (
              <>
                <div className="pref-identity">
                  {picture ? (
                    <img
                      src={picture}
                      referrerPolicy="no-referrer"
                      alt="Photo preview"
                    />
                  ) : (
                    <UserCircle size={48} />
                  )}
                  <div>
                    <strong>
                      {selected?.name ||
                        (picture ? providerLabel + " photo" : "No photo")}
                    </strong>
                    <span>
                      {picture === saved.image ? "Current photo" : "Preview"}
                    </span>
                  </div>
                  {saved.providerImage && picture !== saved.providerImage && (
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={!left}
                      onClick={() => change({ image: saved.providerImage! })}
                    >
                      Use {providerLabel} photo
                    </Button>
                  )}
                </div>
                <div className="pref-heading">
                  <h3>Avatars</h3>
                  {limit("photo")}
                </div>
                <div className="pref-avatars">
                  {avatars.map(({ name, src }) => (
                    <button
                      type="button"
                      key={src}
                      disabled={!left}
                      aria-pressed={picture === src}
                      aria-label={name}
                      title={name}
                      onClick={() => {
                        change({ image: src });
                      }}
                    >
                      <img src={src} alt="" />
                      {picture === src && <Check size={15} weight="bold" />}
                    </button>
                  ))}
                </div>
              </>
            )}
            {panel === "privacy" && (
              <>
                <h3>Visibility</h3>
                <div className="pref-list">
                  {visibility.slice(0, 4).map(permission)}
                </div>
                <small>
                  {draft.isPublic
                    ? "Public · name, photo, bio, skills, interests and progress"
                    : "Private · profile and rankings hidden"}
                </small>
                <h3>My dashboard</h3>
                <div className="pref-list">
                  {visibility.slice(4).map(permission)}
                </div>
                {limit("privacy")}
              </>
            )}
            {panel === "league" && (
              <>
                <h3 className="rc-row">
                  <img src="/flags/cambodia.svg" width="30" alt="" />
                  Cambodia league
                </h3>
                <label>
                  Nickname
                  <input
                    minLength={2}
                    maxLength={24}
                    value={draft.leagueAlias}
                    required={!removing}
                    onChange={(e) => change({ leagueAlias: e.target.value })}
                  />
                </label>
                <label>
                  City or province
                  <select
                    value={draft.leagueCity}
                    required={!removing}
                    onChange={(e) => change({ leagueCity: e.target.value })}
                  >
                    <option value="">Choose city</option>
                    {cities.map((city) => (
                      <option key={city}>{city}</option>
                    ))}
                  </select>
                </label>
                <label>
                  School (optional)
                  <input
                    maxLength={80}
                    value={draft.leagueSchool}
                    onChange={(e) => change({ leagueSchool: e.target.value })}
                  />
                </label>
                <small>
                  Your school stays private. Rankings follow Privacy.
                </small>
                {saved.leagueCity && (
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() =>
                      change({
                        leagueAlias: "",
                        leagueCity: "",
                        leagueSchool: "",
                      })
                    }
                  >
                    Clear league details
                  </Button>
                )}
                {limit("league")}
              </>
            )}
            {panel === "preferences" && (
              <>
                <h3>Preferences</h3>
                <div className="pref-list">
                  <div>
                    Theme
                    <div className="rc-segment">
                      {(["dark", "light"] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          aria-pressed={prefs.mode === mode}
                          onClick={() => pref({ mode })}
                        >
                          {mode === "dark" ? "Dark" : "Light"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    Dashboard language
                    <div className="rc-segment">
                      <button
                        type="button"
                        aria-pressed={prefs.lang === "en"}
                        onClick={() => pref({ lang: "en" })}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        lang="km"
                        aria-pressed={prefs.lang === "kh"}
                        onClick={() => pref({ lang: "kh" })}
                      >
                        ខ្មែរ
                      </button>
                    </div>
                  </div>
                  <div>
                    Daily goal
                    <div className="rc-segment">
                      {goals.map((goal) => (
                        <button
                          type="button"
                          key={goal}
                          aria-pressed={prefs.goal === goal}
                          onClick={() => pref({ goal })}
                        >
                          {goal} XP
                        </button>
                      ))}
                    </div>
                  </div>
                  <Toggle
                    label="Practice sounds"
                    value={prefs.sound}
                    change={(sound) => pref({ sound })}
                  />
                  <Toggle
                    label="Daily goal reminders"
                    value={prefs.notify}
                    change={(notify) => pref({ notify })}
                  />
                </div>
                {limit("preferences")}
              </>
            )}
            {security && (
              <>
                <h3>Sign-in</h3>
                <div className="pref-security">
                  <span>{saved.email || "No email"}</span>
                  {saved.provider && (
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      href={
                        saved.provider === "github"
                          ? "https://github.com/settings/security"
                          : "https://myaccount.google.com/security"
                      }
                    >
                      {saved.provider === "github" ? "GitHub" : "Google"}{" "}
                      security and 2FA <ArrowUpRight size={16} />
                    </a>
                  )}
                </div>
                <h3>{first ? "Set password" : "Change password"}</h3>
                {blocked ? (
                  <>
                    <small>
                      Sign in again with a verified provider email. Set your
                      password within 15 minutes.
                    </small>
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={() => {
                        try {
                          sessionStorage.setItem("rc-security", "1");
                        } catch {}
                        void signOut({
                          redirectTo: "/login?callbackUrl=%2Fsettings",
                        });
                      }}
                    >
                      Sign out and verify
                    </Button>
                  </>
                ) : (
                  <>
                    <input
                      hidden
                      readOnly
                      autoComplete="username"
                      value={saved.email ?? ""}
                    />
                    {!first && (
                      <label>
                        Current password
                        <input
                          type="password"
                          name="current"
                          autoComplete="current-password"
                          maxLength={128}
                          required
                        />
                      </label>
                    )}
                    <label>
                      New password
                      <input
                        type="password"
                        name="password"
                        autoComplete="new-password"
                        minLength={15}
                        maxLength={128}
                        placeholder="15–128 characters"
                        required
                      />
                    </label>
                    <label>
                      Confirm password
                      <input
                        type="password"
                        name="confirm"
                        autoComplete="new-password"
                        minLength={15}
                        maxLength={128}
                        required
                      />
                    </label>
                    <small>Saving signs out other sessions.</small>
                  </>
                )}
                {limit("password")}
              </>
            )}
          </fieldset>
        </div>
        <footer>
          <span role="status">{message || (!left ? "Limit reached" : "")}</span>
          {!blocked && (
            <Button type="submit" variant="primary" disabled={disabled}>
              {busy ? "Saving…" : submit}
            </Button>
          )}
        </footer>
      </form>
    </div>
  );
}
