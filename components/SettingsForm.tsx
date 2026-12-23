"use client";
import { useEffect, useRef, useState } from "react";
import { Button, Input, Switch } from "@cloudflare/kumo";
import { ArrowUpRight, Check, SignOut } from "@phosphor-icons/react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { LoadingLine } from "./LearningUI";
import { privacyChanges, readPrivacy, type Preference } from "@/lib/privacy";

const publicChoices = [
  ["isPublic", "Public profile"],
  ["showInRankings", "List my score on the leaderboard"],
  ["showRegion", "Show my location and join regional rankings"],
  ["showCollection", "Show collection on public profile"],
] as const;
const dashboardChoices = [
  ["dashboardIdentity", "Name, username, level badge and photo"],
  ["dashboardProgress", "Progress, score and streak"],
  ["dashboardActivity", "Activity history and study time"],
] as const;

export default function SettingsForm() {
  const [name, setName] = useState(""),
    [username, setUsername] = useState("");
  const savedAccount = useRef({ name: "", username: "" });
  const [provider, setProvider] = useState(""),
    [email, setEmail] = useState("");
  const [dark, setDark] = useState(true),
    [notify, setNotify] = useState(true),
    [sound, setSound] = useState(true);
  const [lang, setLang] = useState("en"),
    [goal, setGoal] = useState("10");
  const privacySection = useRef<HTMLElement>(null);
  const [privacy, setPrivacy] = useState(() => readPrivacy({}));
  const [savedPrivacy, setSavedPrivacy] = useState(privacy);
  const [msg, say] = useState(""),
    [ready, loaded] = useState(false),
    [saving, busy] = useState(false);
  const router = useRouter();
  useEffect(() => {
    if (ready && window.location.hash === "#privacy")
      privacySection.current?.focus();
  }, [ready]);
  useEffect(() => {
    let active = true;
    async function load() {
      const [details, session] = await Promise.all([
        fetch("/api/settings", { cache: "no-store" }),
        fetch("/api/auth/session", { cache: "no-store" }),
      ]);
      if (!details.ok || !session.ok) throw Error();
      const account = await details.json(),
        user = (await session.json()).user;
      if (!active) return;
      setEmail(user?.email ?? "");
      savedAccount.current = {
        name: account.name ?? "",
        username: account.username ?? "",
      };
      setName(savedAccount.current.name);
      setUsername(savedAccount.current.username);
      setProvider(account.provider ?? "");
      const visibility = readPrivacy(account);
      setPrivacy(visibility);
      setSavedPrivacy(visibility);
      try {
        const prefs = JSON.parse(
          localStorage.getItem("riencode:settings") || "{}",
        );
        setLang(prefs.lang || "en");
        setGoal(prefs.goal || "10");
        setNotify(prefs.notify ?? true);
        setSound(localStorage.getItem("practice-muted") !== "1");
      } catch {}
      setDark(document.documentElement.dataset.mode !== "light");
      loaded(true);
    }
    void load().catch(() => say("Could not load your account settings."));
    return () => {
      active = false;
    };
  }, []);
  async function save() {
    busy(true);
    say("");
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Saving device preferences must not republish a profile hidden elsewhere.
        body: JSON.stringify({
          ...(name !== savedAccount.current.name && { name }),
          ...(username !== savedAccount.current.username && { username }),
          ...privacyChanges(savedPrivacy, privacy),
        }),
      });
      if (res.status === 409) {
        say("That username is already taken.");
        return;
      }
      if (!res.ok) {
        say(
          res.status === 400
            ? "Choose an available username with 3–40 letters, numbers, hyphens or underscores."
            : "Could not save. Check your sign-in.",
        );
        return;
      }
      savedAccount.current = { name, username };
      setSavedPrivacy(privacy);
      document.documentElement.dataset.mode = dark ? "dark" : "light";
      window.dispatchEvent(new Event("riencode:account"));
      try {
        localStorage.setItem("riencode:mode", dark ? "dark" : "light");
        localStorage.setItem("practice-muted", sound ? "0" : "1");
        localStorage.setItem(
          "riencode:settings",
          JSON.stringify({ lang, goal, notify }),
        );
        say("Settings saved.");
      } catch {
        say("Account saved. Device preferences could not be saved.");
      }
      router.refresh();
    } catch {
      say("Settings could not be saved. Try again.");
    } finally {
      busy(false);
    }
  }
  if (!ready)
    return msg ? (
      <p role="status">{msg}</p>
    ) : (
      <LoadingLine label="Loading settings…" />
    );
  const github = provider === "github";
  function preference([key, label]: readonly [Preference, string]) {
    return (
      <Switch
        key={key}
        label={label}
        checked={privacy[key]}
        disabled={saving}
        onCheckedChange={(value) =>
          setPrivacy((current) => ({ ...current, [key]: value }))
        }
      />
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div className="rc-settings-grid">
        <section>
          <h2>Account</h2>
          <label>
            Display name
            <Input
              aria-label="Display name"
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Username
            <Input
              aria-label="Username"
              value={username}
              required
              maxLength={40}
              pattern="[a-zA-Z0-9_\-]{3,40}"
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>
          {email && (
            <div>
              Sign-in email<small>{email}</small>
            </div>
          )}
          {provider && (
            <a
              className="rc-row"
              href={
                github
                  ? "https://github.com/settings/security"
                  : "https://myaccount.google.com/security"
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              {github ? "GitHub" : "Google"} security and 2FA{" "}
              <ArrowUpRight size={16} />
            </a>
          )}
          <Button
            type="button"
            variant="secondary"
            onClick={() => signOut({ redirectTo: "/" })}
          >
            <SignOut size={17} />
            Sign out
          </Button>
        </section>
        <section>
          <h2>Preferences</h2>
          <div>
            Theme
            <div className="rc-segment">
              {["Dark", "Light"].map((v, i) => (
                <button
                  type="button"
                  aria-pressed={dark === (i === 0)}
                  key={v}
                  onClick={() => setDark(i === 0)}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          <div>
            Language
            <div className="rc-segment">
              <button
                type="button"
                aria-pressed={lang === "en"}
                onClick={() => setLang("en")}
              >
                English
              </button>
              <button
                type="button"
                aria-pressed={lang === "kh"}
                onClick={() => setLang("kh")}
                lang="km"
              >
                ខ្មែរ
              </button>
            </div>
          </div>
          <div>
            Daily goal
            <div className="rc-segment">
              {["5", "10", "20", "50"].map((v) => (
                <button
                  type="button"
                  aria-pressed={v === goal}
                  key={v}
                  onClick={() => setGoal(v)}
                >
                  {v} XP
                </button>
              ))}
            </div>
          </div>
          <Switch
            label="Practice sounds"
            checked={sound}
            onCheckedChange={setSound}
          />
          <Switch
            label="Practice reminders"
            checked={notify}
            onCheckedChange={setNotify}
          />
        </section>
        <section
          className="rc-privacy"
          aria-label="Privacy"
          ref={privacySection}
          tabIndex={-1}
        >
          <div className="rc-privacy-options">
            <h2>Privacy</h2>
            {publicChoices.map(preference)}
            <small aria-live="polite">
              {!privacy.isPublic
                ? "Your profile is private. Sharing choices apply when you publish it."
                : privacy.showInRankings
                  ? "Rankings show your name, photo, username, level and score. League members appear under their nickname."
                  : "Your profile is public. You are hidden from rankings."}
              {privacy.isPublic &&
                privacy.showRegion &&
                " Your location is public. Regional rankings require a shared score and league membership."}
            </small>
          </div>
          <div className="rc-privacy-options">
            <h2>Dashboard</h2>
            {dashboardChoices.map(preference)}
            <small>Only you can open your dashboard.</small>
          </div>
        </section>
      </div>
      <div className="rc-form-actions">
        <span role="status">{msg}</span>
        <Button type="submit" variant="primary" disabled={saving}>
          <Check size={18} />
          {saving ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}
