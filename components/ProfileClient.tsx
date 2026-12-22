"use client";
import Link from "@/components/LearningLink";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { Button, Dialog, Input, Textarea } from "@cloudflare/kumo";
import {
  ArrowRight,
  BookmarkSimple,
  Fire,
  Globe,
  LockSimple,
  MapPin,
  PencilSimple,
  X,
} from "@phosphor-icons/react";
import RewardsPanel from "./RewardsPanel";
import AchievementSystem, { BadgeArt } from "./AchievementSystem";
import LevelPin from "./LevelPin";
import TrackProgress from "./TrackProgress";
import { ProgressLine, TrackLogo } from "./LearningUI";
import { levelTier, levelTiers } from "@/lib/league";
import { duration } from "@/lib/activity";
import { address, lessonIndex, tracks } from "@/lib/path";
import { lessonName } from "@/lib/course-view";
export type ProfileData = {
  owner: string;
  siteSeconds: number;
  league: { alias: string; city: string; school: string };
  name: string;
  image: string;
  provider: string;
  xp: number;
  level: number;
  streak: number;
  lessonsDone: number;
  username: string;
  location: string;
  summary: string;
  socials: string;
  interests: string;
  skills: string;
  toolstack: string;
  certifications: string;
  isPublic: boolean;
  badges: { name: string; description: string }[];
  week: { xp: number; lessons: number; missions: number };
  activity: { day: string; xp: number }[];
  history: {
    seconds: number;
    steps: number;
    claimed: boolean;
    lessonId: string;
    completed: boolean;
    xpEarned: number;
  }[];
  courseDone: Record<string, number>;
};

const lessons = lessonIndex();
const fields = [
  ["name", "Display name", 80],
  ["username", "Username", 40],
  ["location", "Location", 80],
  ["summary", "About me", 500],
  ["interests", "Interests", 300],
  ["skills", "Skills", 300],
  ["toolstack", "Tools", 300],
  ["socials", "Social links", 500],
  ["certifications", "Certifications", 500],
] as const;
const tabs = ["Overview", "About", "Badges", "Saved courses"] as const;
export default function ProfileClient({ data }: { data: ProfileData }) {
  const [tab, pick] = useState<(typeof tabs)[number]>("Overview");
  const [week, period] = useState(false);
  const [isPublic, publish] = useState(data.isPublic);
  const [editing, edit] = useState(false),
    [msg, notify] = useState(""),
    [saving, busy] = useState(false);
  const router = useRouter();
  const storage = "riencode:fav-modules:" + data.owner;
  const [saved, favorite] = useState<string[]>([]);
  useEffect(() => {
    try {
      favorite(JSON.parse(localStorage.getItem(storage) || "[]"));
    } catch {}
  }, [storage]);
  function toggle(key: string) {
    const list = saved.includes(key)
      ? saved.filter((k) => k !== key)
      : [...saved, key];
    favorite(list);
    try {
      localStorage.setItem(storage, JSON.stringify(list));
    } catch {}
  }
  async function save(patch: Record<string, unknown>) {
    busy(true);
    notify("");
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.status === 409) {
        notify("Username already taken. Choose another.");
        return;
      }
      if (!res.ok) throw Error();
      if (typeof patch.isPublic === "boolean") publish(patch.isPublic);
      edit(false);
      notify("Profile saved.");
      window.dispatchEvent(new Event("riencode:account"));
      router.refresh();
    } catch {
      notify("Profile could not be saved. Check your username and sign-in.");
    } finally {
      busy(false);
    }
  }
  const stats = week
    ? data.week
    : {
        xp: data.xp,
        lessons: data.lessonsDone,
        missions: data.history.reduce((n, r) => n + r.steps, 0),
      };
  const current = levelTier(data.level);
  const seconds =
    data.siteSeconds + data.history.reduce((n, h) => n + h.seconds, 0);
  return (
    <div className="rc-account">
      <header className="rc-profile rc-panel">
        <div
          className="rc-profile-pic"
          style={{ "--tier": current.color } as CSSProperties}
        >
          {data.image ? (
            <img src={data.image} alt="" referrerPolicy="no-referrer" />
          ) : (
            (data.name || data.username).slice(0, 1).toUpperCase()
          )}
        </div>
        <div className="rc-identity">
          <div className="rc-row">
            <h1>{data.name || data.username}</h1>
            <LevelPin level={data.level} />
          </div>
          {data.username && <span>@{data.username}</span>}
          {data.location && (
            <span className="rc-row">
              <MapPin size={15} />
              {data.location}
            </span>
          )}
        </div>
        <div className="rc-row rc-profile-actions">
          <Dialog.Root
            open={editing}
            onOpenChange={(v) => {
              edit(v);
              notify("");
            }}
          >
            <Dialog.Trigger
              render={(p) => (
                <Button variant="secondary" {...p}>
                  <PencilSimple size={16} />
                  Edit profile
                </Button>
              )}
            />
            <Dialog className="rc-settings rc-settings-dialog kumo-double-dialog">
              <div className="rc-titlebar">
                <Dialog.Title>Edit profile</Dialog.Title>
                <Dialog.Close
                  render={(p) => (
                    <Button
                      variant="ghost"
                      {...p}
                      aria-label="Close profile editor"
                    >
                      <X size={20} />
                    </Button>
                  )}
                />
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void save(Object.fromEntries(new FormData(e.currentTarget)));
                }}
              >
                <div className="rc-profile-edit">
                  {fields.map(([key, label, max]) => (
                    <label key={key}>
                      {label}
                      {key === "summary" ? (
                        <Textarea
                          name={key}
                          defaultValue={data[key]}
                          aria-label={label}
                          maxLength={max}
                        />
                      ) : (
                        <Input
                          name={key}
                          aria-label={label}
                          defaultValue={data[key]}
                          maxLength={max}
                          required={key === "username"}
                          minLength={key === "username" ? 3 : undefined}
                        />
                      )}
                    </label>
                  ))}
                </div>
                <div className="rc-form-actions">
                  <span role="status">{msg}</span>
                  <Button type="submit" variant="primary" disabled={saving}>
                    Save profile
                  </Button>
                </div>
              </form>
            </Dialog>
          </Dialog.Root>
          <Button
            variant="secondary"
            disabled={saving}
            title={
              isPublic
                ? "Hide from leaderboard"
                : "Show my username and scores on the leaderboard"
            }
            onClick={() => save({ isPublic: !isPublic })}
          >
            {isPublic ? <LockSimple size={16} /> : <Globe size={16} />}
            {isPublic ? "Make private" : "Make public"}
          </Button>
        </div>
      </header>
      {msg && !editing && <p role="status">{msg}</p>}
      <div className="rc-titlebar">
        <div className="rc-segment" aria-label="Profile views" role="group">
          {tabs.map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => pick(t)}>
              {t}
            </button>
          ))}
        </div>
        <span className="rc-visibility">
          {isPublic ? "Public on leaderboard" : "Private profile"}
        </span>
      </div>
      {tab === "Overview" && (
        <>
          <div className="rc-detail-grid">
            <section className="rc-panel rc-level">
              <div className="rc-titlebar">
                <h2>Level {data.level}</h2>
                <span>{data.xp.toLocaleString()} XP</span>
              </div>
              <ProgressLine
                value={data.xp % 100}
                total={100}
                label="Level progress"
              />
              <p>
                {100 - (data.xp % 100)} XP to level {data.level + 1}
              </p>
              <div className="rc-tiers">
                {levelTiers.map((t) => (
                  <span
                    key={t.min}
                    title={"Level " + t.min}
                    data-current={t.min === current.min}
                  >
                    {t.name}
                  </span>
                ))}
              </div>
              <div className="rc-row">
                <Fire size={18} />
                {data.streak} day streak · {duration(seconds)} active
              </div>
            </section>
            <section className="rc-panel rc-stats">
              <div className="rc-titlebar">
                <h2>Activity</h2>
                <div className="rc-segment">
                  <button aria-pressed={week} onClick={() => period(true)}>
                    This week
                  </button>
                  <button aria-pressed={!week} onClick={() => period(false)}>
                    Total
                  </button>
                </div>
              </div>
              <div className="rc-titlebar" aria-live="polite">
                <span>
                  <b>{stats.xp}</b> XP
                </span>
                <span>
                  <b>{stats.missions}</b>{" "}
                  {stats.missions === 1 ? "mission" : "missions"}
                </span>
                <span>
                  <b>{stats.lessons}</b>{" "}
                  {stats.lessons === 1 ? "lesson" : "lessons"}
                </span>
              </div>
              <div className="rc-heat" aria-label="XP by day">
                {data.activity.map(({ day, xp }) => (
                  <i
                    key={day}
                    title={day + " · " + xp + " XP"}
                    style={
                      xp
                        ? {
                            background: "var(--rc-good)",
                            opacity: Math.min(1, 0.3 + xp / 45),
                          }
                        : {}
                    }
                  />
                ))}
              </div>
              <small>Daily XP · Last 35 days</small>
            </section>
          </div>
          <h2>Course progress</h2>
          <TrackProgress done={data.courseDone} />
          <RewardsPanel data={data} />
          {data.history.length > 0 && (
            <section className="rc-panel rc-about">
              <h2>Recent lessons</h2>
              {data.history.slice(0, 5).map((h) => {
                const item = lessons.get(h.lessonId);
                return (
                  item && (
                    <Link
                      key={h.lessonId}
                      className="rc-titlebar"
                      href={address(item.track.key, item.index)}
                    >
                      <span className="rc-row">
                        <TrackLogo track={item.track} />
                        {lessonName(item.drill)}
                      </span>
                      <span>
                        {h.steps}/2 · {h.xpEarned} XP
                      </span>
                    </Link>
                  )
                );
              })}
            </section>
          )}
        </>
      )}
      {tab === "About" && (
        <section className="rc-panel rc-about">
          {fields
            .slice(3)
            .filter(([key]) => data[key])
            .map(([key, label]) => (
              <div key={key}>
                <h2>{label}</h2>
                <p>{data[key]}</p>
              </div>
            ))}
          <button
            type="button"
            className="rc-action"
            onClick={() => edit(true)}
          >
            <PencilSimple size={17} />
            Edit details
          </button>
        </section>
      )}
      {tab === "Badges" && (
        <div className="mt-6 grid gap-8">
          <AchievementSystem
            metrics={{
              xp: data.xp,
              level: data.level,
              streak: data.streak,
              lessons: data.lessonsDone,
              daily: data.activity.filter((d) => d.xp > 0).length,
              badges: data.badges.length,
              dailyPeak: Math.max(0, ...data.activity.map((d) => d.xp)),
              claims:
                data.history.filter((h) => h.claimed).length +
                data.badges.length,
            }}
          />
          {data.badges.length > 0 && (
            <div className="rc-topic-grid">
              {data.badges.map((b) => (
                <section key={b.name} className="rc-panel rc-path">
                  <BadgeArt
                    color="#FFD700"
                    deep="#7A5B00"
                    kind="crown"
                    label={b.name}
                    size={92}
                  />
                  <h2>{b.name}</h2>
                  <span>{b.description}</span>
                </section>
              ))}
            </div>
          )}
        </div>
      )}
      {tab === "Saved courses" && (
        <div className="rc-paths">
          {[...tracks]
            .sort(
              (a, b) =>
                Number(saved.includes(b.key)) - Number(saved.includes(a.key)),
            )
            .map((track) => (
              <section className="rc-path rc-panel" key={track.key}>
                <div className="rc-row">
                  <TrackLogo track={track} />
                  <strong>{track.name}</strong>
                  <button
                    aria-label={"Save " + track.name}
                    aria-pressed={saved.includes(track.key)}
                    onClick={() => toggle(track.key)}
                  >
                    <BookmarkSimple
                      size={20}
                      weight={saved.includes(track.key) ? "fill" : "regular"}
                    />
                  </button>
                </div>
                <Link
                  className="rc-row rc-text-link"
                  href={"/courses/" + track.key}
                >
                  View lessons <ArrowRight size={16} />
                </Link>
              </section>
            ))}
        </div>
      )}
    </div>
  );
}
