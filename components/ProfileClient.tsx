"use client";
import Link from "@/components/LearningLink";
import { profileFields as fields } from "@/lib/settings";
import { useEffect, useState, type CSSProperties } from "react";
import { ArrowRight, BookmarkSimple, MapPin } from "@phosphor-icons/react";
import MemberIdentity from "./MemberIdentity";
import TrackProgress from "./TrackProgress";
import { TrackLogo } from "./LearningUI";
import { levelTier } from "@/lib/league";
import ProfileUnlocks from "./ProfileUnlocks";
import ProfileActivity from "./ProfileActivity";
import type { Collection } from "@/lib/collection";
import { address, lessonIndex, tracks } from "@/lib/path";
import { lessonName } from "@/lib/course-view";
export type ProfileData = {
  isPublic: boolean;
  owner: string;
  siteSeconds: number;
  name: string;
  image: string;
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
  collection: Collection;
  activity: import("@/lib/profile-activity").ActivitySeries;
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
const tabs = ["Overview", "Collection", "About", "Saved courses"] as const;
export default function ProfileClient({ data }: { data: ProfileData }) {
  const [tab, pick] = useState<(typeof tabs)[number]>("Overview");
  const { isPublic } = data;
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
  const current = levelTier(data.level);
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
          <MemberIdentity
            name={data.name}
            username={data.username}
            level={data.level}
            profile
            linked={isPublic}
          />
          {data.location && (
            <span className="rc-row">
              <MapPin size={15} />
              {data.location}
            </span>
          )}
        </div>
      </header>
      <div className="rc-titlebar">
        <div className="rc-segment" aria-label="Profile views" role="group">
          {tabs.map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => pick(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      {tab === "Overview" && (
        <>
          <div className="pu-board">
            <ProfileActivity data={data} />
          </div>
          <h2>Course progress</h2>
          <TrackProgress done={data.courseDone} />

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
          {!fields.slice(3).some(([key]) => data[key]) && (
            <p>No details yet.</p>
          )}
        </section>
      )}
      {tab === "Collection" && <ProfileUnlocks data={data} />}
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
