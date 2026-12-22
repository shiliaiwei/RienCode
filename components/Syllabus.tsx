"use client";
import Link from "@/components/LearningLink";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import {
  ArrowRight,
  BookOpen,
  Code,
  LockSimple,
  CaretLeft,
  CaretRight,
  CheckCircle,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import { Button } from "@cloudflare/kumo";
import { address, practiceAddress, type Track } from "@/lib/path";
import { outline, type Summary } from "@/lib/course-view";
import { CourseArt } from "./Courses";
import { ProgressLine } from "./LearningUI";

const pageSize = 10;
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[-_:]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
export default function Syllabus({
  track,
  owner,
  marks,
  focus,
}: {
  track: Track;
  owner?: string;
  marks: Summary[] | null;
  focus: number;
}) {
  // Changing modes never starts sign-in or clears the learner's search.
  const practice = useSearchParams().get("mode") === "practice";
  const destination = practice ? practiceAddress : address;
  function chooseMode(handsOn: boolean) {
    if (handsOn === practice) return;
    const url = new URL(window.location.href);
    if (handsOn) url.searchParams.set("mode", "practice");
    else url.searchParams.delete("mode");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }
  const rows = outline(track.key);
  const groups = Array.from(new Set(rows.map((r) => r.group)));
  const byId = new Map(marks?.map((m) => [m.lessonId, m]));
  const progress =
    marks?.filter((m) => rows.some((r) => r.id === m.lessonId)) ?? [];
  const completed = progress.filter((m) => m.completed).length;
  const resume =
    progress.find((m) => !m.completed && m.startedAt) ??
    progress.find((m) => !m.completed);
  const suggested =
    rows.find((r) => r.id === resume?.lessonId) ??
    rows.find((r) => !byId.get(r.id)?.completed) ??
    rows[0];
  const initial = rows[focus] ?? suggested;
  const [group, pick] = useState(initial.group);
  const [query, search] = useState("");
  const [page, setPage] = useState(
    Math.floor(
      rows.filter((r) => r.group === initial.group && r.index < initial.index)
        .length / pageSize,
    ),
  );
  const [local, setLocal] = useState<Record<string, string>>({});
  useEffect(() => {
    const refresh = () => {
      const values: Record<string, string> = {};
      try {
        for (const { id } of outline(track.key)) {
          if (!owner && localStorage.getItem("riencode:read:" + id))
            values[id] = "Viewed";
          if (
            owner &&
            localStorage.getItem("riencode:workspace:" + owner + ":" + id)
          )
            values[id] = "Draft";
        }
      } catch {}
      setLocal(values);
    };
    refresh();
    window.addEventListener("pageshow", refresh);
    return () => window.removeEventListener("pageshow", refresh);
  }, [owner, track.key]);
  function selectTopic(name: string) {
    pick(name);
    search("");
    setPage(0);
  }
  const q = normalize(query);
  const matches = rows.filter((r) =>
    q
      ? normalize([r.index + 1, r.name, r.detail, r.group].join(" ")).includes(
          q,
        )
      : r.group === group,
  );
  const pages = Math.ceil(matches.length / pageSize);
  const visible = matches.slice(page * pageSize, (page + 1) * pageSize);
  const target =
    (!q && visible.find((row) => row.id === initial.id)) ||
    visible[0] ||
    initial;
  const selected = byId.get(target.id);
  const canResume = practice
    ? selected?.startedAt
    : selected || local[target.id];
  const action = selected?.completed
    ? "Review"
    : canResume
      ? "Continue"
      : "Start";
  const percent = Math.round((completed / rows.length) * 100);
  return (
    <div
      className="rc-outline"
      style={{ "--hue": track.color } as CSSProperties}
    >
      <section className="rc-course-hero rc-panel">
        <div>
          <div className="rc-row rc-meta">
            {groups.length} topics <i /> {rows.length} lessons
          </div>
          <h1>{track.name}</h1>
          <p>{track.summary}</p>
          <Link
            className="rc-primary"
            href={destination(track.key, target.index)}
            prefetch={false}
            title={track.name + " · " + target.name}
          >
            {practice && !owner
              ? "Sign in to practice"
              : action + (practice ? " hands-on" : " theory")}
            <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <CourseArt track={track} />
        <div className="rc-course-progress">
          <div className="rc-row">
            <span>Course progress</span>
            <strong>{marks ? percent + "%" : "—"}</strong>
          </div>
          <ProgressLine
            value={completed}
            total={rows.length}
            label="Course progress"
          />
          <div className="rc-row">
            {marks ? (
              <>
                <span>
                  {completed} / {rows.length} complete
                </span>
                <span>
                  {progress.reduce((sum, r) => sum + r.xpEarned, 0)} XP
                </span>
              </>
            ) : (
              <span>Progress unavailable</span>
            )}
          </div>
        </div>
      </section>
      <div className="rc-browser">
        <aside className="rc-index">
          <h2>Topics</h2>
          <select
            aria-label="Choose topic"
            className="rc-select"
            value={q ? "" : group}
            onChange={(e) => selectTopic(e.target.value)}
          >
            {q && (
              <option value="" disabled>
                All topics
              </option>
            )}
            {groups.map((name, i) => (
              <option key={name} value={name}>
                {i + 1}. {name}
              </option>
            ))}
          </select>
          <div className="rc-topics">
            {groups.map((name, i) => {
              const items = rows.filter((r) => r.group === name);
              const count = items.filter(
                (r) => byId.get(r.id)?.completed,
              ).length;
              return (
                <button
                  key={name}
                  aria-pressed={!q && group === name}
                  onClick={() => selectTopic(name)}
                >
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {name}
                  {count === items.length ? (
                    <CheckCircle size={18} />
                  ) : (
                    <small>
                      {count ? count + "/" : ""}
                      {items.length}
                    </small>
                  )}
                </button>
              );
            })}
          </div>
        </aside>
        <section className="rc-lessons">
          <div className="rc-lesson-filter">
            <div
              className="rc-segment rc-modes"
              role="group"
              aria-label="Learning mode"
            >
              <button
                type="button"
                aria-pressed={!practice}
                onClick={() => chooseMode(false)}
              >
                <BookOpen size={19} aria-hidden />
                Theory
                {!owner && <span>Free</span>}
              </button>
              <button
                type="button"
                aria-pressed={practice}
                onClick={() => chooseMode(true)}
                title={
                  owner
                    ? "Practice in the editor"
                    : "Sign in when you start coding"
                }
              >
                <Code size={19} aria-hidden />
                Hands-on
                {!owner && (
                  <LockSimple size={14} aria-label="Sign-in required to code" />
                )}
              </button>
            </div>
            <label>
              <MagnifyingGlass size={19} />
              <input
                type="search"
                placeholder="Search all lessons"
                aria-label="Search all lessons"
                value={query}
                onChange={(e) => {
                  search(e.target.value);
                  setPage(0);
                }}
              />
              {query && (
                <button
                  aria-label="Clear search"
                  onClick={() => selectTopic(group)}
                >
                  <X size={16} />
                </button>
              )}
            </label>
          </div>
          <h2 className="sr-only">{q ? "Search results" : group}</h2>
          <div className="rc-lesson-list">
            {visible.map((r) => {
              const saved = byId.get(r.id);
              const state = saved?.completed
                ? "Completed"
                : saved?.steps
                  ? "1/2"
                  : saved?.startedAt
                    ? "Resume"
                    : saved
                      ? "Viewed"
                      : local[r.id];
              return (
                <Link
                  key={r.id}
                  href={destination(track.key, r.index)}
                  prefetch={false}
                  className="rc-lesson-row"
                  data-focus={r.index === focus}
                  aria-label={
                    (practice ? "Hands-on" : "Theory") +
                    ", Lesson " +
                    (r.index + 1) +
                    ", " +
                    r.name +
                    " " +
                    r.detail +
                    (state ? ", " + state : "") +
                    (practice && !owner ? ", sign in to practice" : "")
                  }
                >
                  <span className="rc-number">
                    {saved?.completed ? (
                      <CheckCircle weight="fill" size={21} />
                    ) : (
                      String(r.index + 1).padStart(2, "0")
                    )}
                  </span>
                  <span className="rc-lesson-text">
                    {r.name}
                    {(r.detail || q) && <small>{r.detail || r.group}</small>}
                  </span>
                  {state && state !== "Completed" && <small>{state}</small>}
                  {practice ? (
                    <Code size={19} aria-hidden />
                  ) : (
                    <CaretRight size={16} aria-hidden />
                  )}
                </Link>
              );
            })}
          </div>
          {!matches.length && (
            <div role="status" className="rc-empty">
              No lessons match “{query}”.{" "}
              <button onClick={() => selectTopic(group)}>Clear search</button>
            </div>
          )}
          <div className="rc-pager">
            <span aria-live="polite">
              {matches.length > 0 &&
                page * pageSize +
                  1 +
                  "–" +
                  (page * pageSize + visible.length) +
                  " of " +
                  matches.length +
                  " lessons"}
            </span>
            {pages > 1 ? (
              <>
                <Button
                  variant="secondary"
                  aria-label="Previous page"
                  disabled={!page}
                  onClick={() => setPage(page - 1)}
                >
                  <CaretLeft size={17} />
                </Button>
                <Button
                  variant="secondary"
                  aria-label="Next page"
                  disabled={page + 1 >= pages}
                  onClick={() => setPage(page + 1)}
                >
                  <CaretRight size={17} />
                </Button>
              </>
            ) : (
              !q &&
              groups.indexOf(group) + 1 < groups.length && (
                <button
                  onClick={() => selectTopic(groups[groups.indexOf(group) + 1])}
                >
                  Next topic <ArrowRight size={16} />
                </button>
              )
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
