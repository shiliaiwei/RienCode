"use client";
import { useEffect, useRef, useState } from "react";
import { Button, Input, Switch } from "@cloudflare/kumo";
import { ArrowUpRight, Check, SignOut } from "@phosphor-icons/react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { LoadingLine } from "./LearningUI";
import type { Visibility } from "@/lib/collection";

export default function SettingsForm() {
  const [name, setName] = useState(""),
    [username, setUsername] = useState("");
  const [provider, setProvider] = useState(""),
    [email, setEmail] = useState("");
  const [dark, setDark] = useState(true),
    [notify, setNotify] = useState(true),
    [sound, setSound] = useState(true);
  const [lang, setLang] = useState("en"),
    [goal, setGoal] = useState("10");
  const privacySection = useRef<HTMLElement>(null);
  const [privacy, setPrivacy] = useState<Visibility>({
    isPublic: false,
    showCollection: false,
  });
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
      setName(account.name ?? "");
      setUsername(account.username ?? "");
      setProvider(account.provider ?? "");
      const visibility = {
        isPublic: account.isPublic === true,
        showCollection: account.showCollection === true,
      };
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
          name,
          username,
          ...(privacy.isPublic !== savedPrivacy.isPublic && {
            isPublic: privacy.isPublic,
          }),
          ...(privacy.showCollection !== savedPrivacy.showCollection && {
            showCollection: privacy.showCollection,
          }),
        }),
      });
      if (res.status === 409) {
        say("That username is already taken.");
        return;
      }
      if (!res.ok) {
        say("Could not save. Check your username and sign-in.");
        return;
      }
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
          <h2>Privacy</h2>
          <Switch
            label="Public profile and leaderboard"
            checked={privacy.isPublic}
            disabled={saving}
            onCheckedChange={(isPublic) => setPrivacy({ ...privacy, isPublic })}
          />
          <Switch
            label="Show collection on public profile"
            checked={privacy.showCollection}
            disabled={saving}
            onCheckedChange={(showCollection) =>
              setPrivacy({ ...privacy, showCollection })
            }
          />
          <small aria-live="polite">
            {!privacy.isPublic
              ? privacy.showCollection
                ? "Your collection will be visible when you make your profile public."
                : "Your profile and collection are private."
              : privacy.showCollection
                ? "Visitors can see earned rewards, badges and awards."
                : "Only you can see your collection."}
          </small>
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
