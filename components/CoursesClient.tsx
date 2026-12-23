"use client";
import { useEffect, useState } from "react";
import Link from "@/components/LearningLink";
import {
  ArrowRight,
  BookmarkSimple,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import { tracks, catalog, address } from "@/lib/path";
import { curriculum } from "@/lib/curriculum";
import { courseLink, outline, type Summary } from "@/lib/course-view";
import { CourseArt } from "./Courses";
import { ProgressLine, TrackLogo } from "./LearningUI";

const topics = tracks.flatMap((t, i) => {
  const lessons = outline(t.key);
  return [...new Set(lessons.map((r) => r.group))].map((name, j) => {
    const items = lessons.filter((r) => r.group === name);
    return {
      track: t,
      name,
      items,
      id: t.key + "-" + curriculum[i].groups[j].name,
    };
  });
});
const paths = [
  { name: "Frontend Developer", tracks: tracks.slice() },
  { name: "Web Designer", tracks: tracks.slice(0, 2) },
  { name: "JavaScript Developer", tracks: tracks.slice(2) },
  ...tracks.map((t) => ({ name: t.name + " Skill Path", tracks: [t] })),
];
const tabs = ["Courses", "Saved", "Paths", "Certifications"] as const;
export default function CoursesClient({
  owner,
  marks,
}: {
  owner?: string;
  marks: Summary[] | null;
}) {
  const [tab, change] = useState<(typeof tabs)[number]>("Courses");
  const [page, setPage] = useState(0);
  const [q, search] = useState("");
  const [saved, setSaved] = useState<string[]>([]),
    [enrolled, enroll] = useState<string[]>([]);
  const key = "riencode:fav-module-cards" + (owner ? ":" + owner : "");
  const pathsKey = "riencode:enrolled" + (owner ? ":" + owner : "");
  useEffect(() => {
    try {
      setSaved(
        JSON.parse(
          localStorage.getItem(key) ??
            localStorage.getItem("riencode:fav-module-cards") ??
            "[]",
        ),
      );
      enroll(
        JSON.parse(
          localStorage.getItem(pathsKey) ??
            localStorage.getItem("riencode:enrolled") ??
            "[]",
        ),
      );
    } catch {}
  }, [key, pathsKey]);
  function toggle(id: string) {
    const next = saved.includes(id)
      ? saved.filter((v) => v !== id)
      : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }
  const done = new Set(
    marks?.filter((m) => m.completed).map((m) => m.lessonId),
  );
  const match = (str: string) =>
    str.toLowerCase().includes(q.trim().toLowerCase().replace(/-/g, " "));
  const shown = topics.filter(
    (m) =>
      (tab !== "Saved" || saved.includes(m.id)) &&
      (match(m.track.name + " " + m.name) ||
        m.items.some((r) => match(r.name + " " + r.detail))),
  );
  const current = Math.min(page, Math.max(0, Math.ceil(shown.length / 6) - 1));
  return (
    <div className="rc-account rc-courses">
      <div className="rc-titlebar rc-courses-hero">
        <div>
          <h1>Courses</h1>
          <p>HTML, CSS and JavaScript, step by step.</p>
          <div className="rc-courses-meta">
            <span>{tracks.length} courses</span>
            <span>{topics.length} topics</span>
            <span>
              {tracks.reduce((sum, t) => sum + outline(t.key).length, 0)}{" "}
              lessons
            </span>
          </div>
        </div>
        <div className="rc-segment" role="group" aria-label="Course views">
          {tabs.map((t) => (
            <button
              key={t}
              aria-pressed={tab === t}
              onClick={() => {
                change(t);
                search("");
                setPage(0);
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      {tab === "Courses" && !q && (
        <div className="rc-paths">
          {tracks.map((track) => {
            const lessons = outline(track.key);
            const count = lessons.filter((row) => done.has(row.id)).length;
            return (
              <Link
                key={track.key}
                href={"/courses/" + track.key}
                className="rc-panel rc-catalog"
              >
                <CourseArt track={track} />
                <div>
                  <div className="rc-titlebar">
                    <h2>{track.name}</h2>
                    <ArrowRight size={21} />
                  </div>
                  <p>{track.summary}</p>
                  <ProgressLine
                    label={track.name}
                    value={count}
                    total={lessons.length}
                    hue={track.color}
                  />
                  <span>
                    {marks ? count + " / " : ""}
                    {lessons.length} lessons
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
      {marks === null && <p role="status">Account progress unavailable.</p>}
      {(tab === "Courses" || tab === "Saved") && (
        <>
          <div className="rc-titlebar">
            <h2>{tab === "Saved" ? "Saved topics" : "Browse topics"}</h2>
            <label className="rc-search">
              <MagnifyingGlass size={18} />
              <input
                type="search"
                aria-label="Search topics"
                placeholder="Search topics or lessons"
                value={q}
                onChange={(e) => {
                  search(e.target.value);
                  setPage(0);
                }}
              />
            </label>
          </div>
          <div className="rc-topic-grid">
            {shown
              .slice(current * 6, current * 6 + 6)
              .map(({ track, items, name, id }) => {
                const first =
                  items.find((r) => q && match(r.name + " " + r.detail)) ??
                  items.find((r) => !done.has(r.id)) ??
                  items[0];
                return (
                  <div className="rc-panel rc-topic-item" key={id}>
                    <Link href={courseLink(track, first.index)}>
                      <TrackLogo track={track} size={24} />
                      <span>
                        <strong>{name}</strong>
                        <small>
                          {track.name} · {items.length} lessons
                        </small>
                      </span>
                    </Link>
                    <button
                      aria-label={"Save " + track.name + " " + name}
                      aria-pressed={saved.includes(id)}
                      onClick={() => toggle(id)}
                    >
                      <BookmarkSimple
                        size={20}
                        weight={saved.includes(id) ? "fill" : "regular"}
                      />
                    </button>
                  </div>
                );
              })}
          </div>
          {shown.length > 6 && (
            <div className="rc-pager">
              <span aria-live="polite">
                {current * 6 + 1}–{Math.min(shown.length, current * 6 + 6)} of{" "}
                {shown.length} topics
              </span>
              <button
                disabled={!current}
                className="rc-action"
                onClick={() => setPage(current - 1)}
              >
                Previous
              </button>
              <button
                disabled={(current + 1) * 6 >= shown.length}
                className="rc-action"
                onClick={() => setPage(current + 1)}
              >
                Next
              </button>
            </div>
          )}
          {!shown.length && (
            <div className="rc-empty">
              {q
                ? "No topics match."
                : "Use the bookmark next to a topic to save it here."}
            </div>
          )}
        </>
      )}
      {tab === "Paths" && (
        <div className="rc-topic-grid">
          {paths.map((p) => {
            const items = p.tracks.flatMap((track) =>
              outline(track.key).map((r) => ({ ...r, track })),
            );
            const next = items.find((r) => !done.has(r.id)) ?? items[0];
            const count = items.filter((r) => done.has(r.id)).length;
            return (
              <section key={p.name} className="rc-panel rc-path">
                <h2>{p.name}</h2>
                <span>
                  {count} / {items.length} lessons
                </span>
                <ProgressLine
                  label={p.name}
                  value={count}
                  total={items.length}
                />
                {enrolled.includes(p.name) ? (
                  <Link
                    className="rc-action"
                    href={address(next.track.key, next.index)}
                  >
                    {count === items.length ? "Review" : "Continue path"}{" "}
                    <ArrowRight size={16} />
                  </Link>
                ) : (
                  <button
                    className="rc-action"
                    onClick={() => {
                      const joined = [...enrolled, p.name];
                      enroll(joined);
                      try {
                        localStorage.setItem(pathsKey, JSON.stringify(joined));
                      } catch {}
                    }}
                  >
                    Enroll
                  </button>
                )}
              </section>
            );
          })}
        </div>
      )}
      {tab === "Certifications" && (
        <div className="rc-paths">
          {tracks.map((t) => {
            const count = outline(t.key).filter((r) => done.has(r.id)).length;
            const total = catalog(t.key).length;
            return (
              <section key={t.key} className="rc-panel rc-path">
                <h2>{t.name} certificate</h2>
                <ProgressLine
                  label={t.name + " completed lessons"}
                  value={count}
                  total={total}
                />
                <span>
                  {count} / {total} lessons
                </span>
                <Link
                  href={count === total ? "/quiz" : "/courses/" + t.key}
                  className="rc-action"
                >
                  {count === total ? "Take quiz" : "View lessons"}
                </Link>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
