"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "@/components/LearningLink";

import { tracks, catalog, address } from "@/lib/path";
import { parts as topics, courseParts } from "@/lib/parts";
import { courseLink, outline, type Summary } from "@/lib/course-view";
import { pad } from "./PathUI";
import type { Part } from "@/lib/hardware";

import { ProgressLine } from "./LearningUI";

const paths = [
  { name: "Frontend Developer", tracks: tracks.slice() },
  { name: "Web Designer", tracks: tracks.slice(0, 2) },
  { name: "JavaScript Developer", tracks: tracks.slice(2) },
  ...tracks.map((t) => ({ name: t.name + " Skill Path", tracks: [t] })),
];
const tabs = ["Courses", "Saved", "Paths", "Certifications"] as const;
export default function CoursesClient({
  children,
  artwork,
  owner,
  marks,
}: {
  children: ReactNode;
  artwork: Part[];
  owner?: string;
  marks: Summary[] | null;
}) {
  const [order] = useState(artwork);
  const [tab, change] = useState<(typeof tabs)[number]>("Courses");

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
  const shown = topics.filter((m) => tab !== "Saved" || saved.includes(m.id));
  return (
    <>
      <header className="library-title">
        <img className="library-art" alt="" width={144} height={96}
          src={`/hardware/${order[tabs.indexOf(tab)]}-small.webp`} />
        <h1>
          Courses<span>.</span>
        </h1>
      </header>
      <div className="library-tabs" role="group" aria-label="Course views">
        {tabs.map((t) => (
          <button data-cli="tab" key={t} aria-pressed={tab === t} onClick={() => change(t)}>
            {t}
          </button>
        ))}
      </div>
      {marks === null && <p role="status">Account progress unavailable.</p>}
      {tab === "Courses" && (
        <>
          {children}
          <h2 className="library-parts">Course parts</h2>
        </>
      )}
      {(tab === "Courses" || tab === "Saved") && (
        <div className="library-grid">
          {tracks.map((track) => {
            const list = shown.filter((p) => p.track === track);
            if (!list.length) return null;
            const lessons = outline(track.key);
            const count = lessons.filter((r) => done.has(r.id)).length;
            return (
              <section className="library-course" key={track.key}>
                <Link
                  className="library-cover"
                  href={"/courses/" + track.key}
                  prefetch={false}
                >
                  <img
                    src={`/logos/ascii/${track.symbol}.webp`}
                    alt=""
                    width={54}
                    height={54}
                  />
                  <div>
                    <h2>{track.name}</h2>
                    <small>
                      {courseParts(track.key).length} parts · {lessons.length}{" "}
                      lessons
                    </small>
                  </div>
                  {owner && marks && (
                    <div className="library-progress">
                      <ProgressLine
                        value={count}
                        total={lessons.length}
                        label={track.name}
                      />
                      <small>
                        {count} of {lessons.length} complete
                      </small>
                    </div>
                  )}
                </Link>
                <ol>
                  {list.map(({ items, name, number, id, summary }) => {
                    const first =
                      items.find((r) => !done.has(r.id)) ?? items[0];
                    const complete = items.filter((r) => done.has(r.id)).length;
                    return (
                      <li key={id}>
                        <Link
                          href={courseLink(track, first.index)}
                          prefetch={false}
                          title={summary}
                        >
                          <span>{pad(number)}</span>
                          <div>
                            <strong>{name}</strong>
                            <small>
                              {complete ? complete + "/" : ""}
                              {items.length} lessons
                            </small>
                          </div>
                        </Link>
                        <button
                          data-cli="compact"
                          aria-label={"Save " + track.name + " " + name}
                          title={
                            saved.includes(id)
                              ? "Remove bookmark"
                              : "Bookmark part"
                          }
                          aria-pressed={saved.includes(id)}
                          onClick={() => toggle(id)}
                        >
                          {saved.includes(id) ? "Saved" : "Save"}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
          {!shown.length && (
            <p role="status">Bookmark a part to save it here.</p>
          )}
        </div>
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
                    data-cli="action"
                    className="rc-action"
                    href={address(next.track.key, next.index)}
                  >
                    {count === items.length ? "Review" : "Continue path"}
                  </Link>
                ) : (
                  <button
                    data-cli="action"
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
                  data-cli="action"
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
    </>
  );
}
