"use client";
import { useEffect, useState } from "react";
import Link from "@/components/LearningLink";
import {
  ArrowRight,
  BookmarkSimple,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import { introductions } from "@/lib/intro-courses";
import { tracks, catalog, address } from "@/lib/path";
import { parts as topics, courseParts } from "@/lib/parts";
import { courseLink, outline, type Summary } from "@/lib/course-view";
import { PathHero, PartCard, pad } from "./PathUI";
import PartIcon from "./PartIcon";
import { ProgressLine } from "./LearningUI";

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
  const normalize = (s: string) => s.trim().toLowerCase().replace(/[-_]/g, " ");
  const match = (str: string) => normalize(str).includes(normalize(q));
  const shown = topics.filter(
    (m) =>
      (tab !== "Saved" || saved.includes(m.id)) &&
      (match(m.track.name + " " + m.name) ||
        m.items.some((r) => match(r.name + " " + r.detail))),
  );
  const intros =
    tab === "Courses"
      ? introductions.filter((t) =>
          match(
            t.name +
              " " +
              t.summary +
              " " +
              t.lessons.map((l) => l.title).join(" "),
          ),
        )
      : [];
  const current =
    tracks.find((t) => outline(t.key).some((r) => !done.has(r.id))) ??
    tracks[0];
  return (
    <>
      <PathHero
        title="Courses"
        href={"/courses/" + current.key}
        action={done.size ? "Continue path" : "Begin path"}
      >
        HTML, CSS and JavaScript, step by step.
      </PathHero>
      <div className="path-controls">
        <div className="rc-segment" role="group" aria-label="Course views">
          {tabs.map((t) => (
            <button
              key={t}
              aria-pressed={tab === t}
              onClick={() => {
                change(t);
                search("");
              }}
            >
              {t}
            </button>
          ))}
        </div>
        {(tab === "Courses" || tab === "Saved") && (
          <label className="path-search">
            <MagnifyingGlass size={19} />
            <input
              type="search"
              placeholder="Search parts or lessons"
              aria-label="Search parts or lessons"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        )}
      </div>
      {marks === null && <p role="status">Account progress unavailable.</p>}
      {(tab === "Courses" || tab === "Saved") && (
        <>
          {tracks.map((track, i) => {
            const list = shown.filter((p) => p.track === track);
            if (!list.length) return null;
            const lessons = outline(track.key);
            const count = lessons.filter((r) => done.has(r.id)).length;
            return (
              <div className="path-stage" key={track.key}>
                <PartCard
                  track={track}
                  title={track.name}
                  label={"Course " + pad(i + 1)}
                >
                  <div className="part-meta">
                    {courseParts(track.key).length} parts · {lessons.length}{" "}
                    lessons
                  </div>
                  <p>{track.summary}</p>
                  {owner && marks && (
                    <>
                      <ProgressLine
                        value={count}
                        total={lessons.length}
                        label={track.name}
                        hue={track.color}
                      />
                      <small>
                        {count} of {lessons.length} complete
                      </small>
                    </>
                  )}
                  <Link href={"/courses/" + track.key}>
                    View course <ArrowRight size={18} />
                  </Link>
                </PartCard>
                <ol className="path-list">
                  {list.map(({ items, name, number, id }) => {
                    const first =
                      items.find(
                        (r) => q.trim() && match(r.name + " " + r.detail),
                      ) ??
                      items.find((r) => !done.has(r.id)) ??
                      items[0];
                    const complete = items.filter((r) => done.has(r.id)).length;
                    return (
                      <li key={id} data-done={complete === items.length}>
                        <Link href={courseLink(track, first.index)}>
                          <PartIcon track={track} number={number} />
                          <span>
                            <strong>{name}</strong>
                            <small>
                              Part {pad(number)} ·{" "}
                              {complete ? complete + "/" : ""}
                              {items.length} lessons
                              {q.trim() &&
                              match(first.name + " " + first.detail)
                                ? " · " + first.name
                                : ""}
                            </small>
                          </span>
                        </Link>
                        <button
                          aria-label={"Save " + track.name + " " + name}
                          title={
                            saved.includes(id)
                              ? "Remove bookmark"
                              : "Bookmark part"
                          }
                          aria-pressed={saved.includes(id)}
                          onClick={() => toggle(id)}
                        >
                          <BookmarkSimple
                            size={20}
                            weight={saved.includes(id) ? "fill" : "regular"}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            );
          })}
          {intros.map((t) => (
            <Link
              key={t.key}
              className="intro-index"
              href={"/courses/" + t.key}
            >
              <img
                width={68}
                height={68}
                alt=""
                src={"/course-map/" + t.symbol + ".webp"}
              />
              <span>
                <strong>{t.name}</strong> {t.lessons.length} introductory
                lessons
              </span>
              <ArrowRight size={20} />
            </Link>
          ))}
          {!shown.length && !intros.length && (
            <div className="rc-empty" role="status">
              {q
                ? "No parts match your search."
                : "Bookmark a part to save it here."}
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
    </>
  );
}
