"use client";
import Link from "@/components/LearningLink";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Code,
  LockSimple,
  CaretRight,
  CheckCircle,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import { courseParts } from "@/lib/parts";
import { address, practiceAddress, type Track } from "@/lib/path";
import { outline, type Summary } from "@/lib/course-view";
import { PathHero, PartCard, pad } from "./PathUI";
import { ProgressLine } from "./LearningUI";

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
  const params = useSearchParams();
  const practice = params.get("mode") === "practice";
  const destination = practice ? practiceAddress : address;
  function chooseMode(handsOn: boolean) {
    if (handsOn === practice) return;
    const url = new URL(window.location.href);
    if (handsOn) url.searchParams.set("mode", "practice");
    else url.searchParams.delete("mode");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }
  const rows = outline(track.key);
  const parts = courseParts(track.key);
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
  useEffect(() => {
    if (focus >= 0)
      document
        .querySelector(".lesson-path [data-current=true]")
        ?.scrollIntoView({ block: "center" });
  }, [focus, track.key]);
  const all = params.get("part") === "all";
  const chosen = Number(params.get("part"));
  const part =
    parts[chosen - 1] ?? parts.find((p) => p.name === initial.group)!;
  const group = part.name;
  const [query, search] = useState("");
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
            (sessionStorage.getItem("riencode:workspace:" + owner + ":" + id) ||
              localStorage.getItem("riencode:workspace:" + owner + ":" + id))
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
  function selectPart(number: number | "all") {
    const url = new URL(window.location.href);
    url.searchParams.set("part", String(number));
    url.searchParams.delete("lesson");
    window.history.pushState(null, "", url.pathname + url.search);
    search("");
  }
  const q = normalize(query);
  const matches = rows.filter((r) =>
    q
      ? normalize([r.index + 1, r.name, r.detail, r.group].join(" ")).includes(
          q,
        )
      : all || r.group === group,
  );
  const target =
    matches.find((r) => r.id === initial.id) ??
    matches.find((r) => !byId.get(r.id)?.completed) ??
    matches[0] ??
    part.items[0];
  const selected = byId.get(target.id);
  const canResume = practice
    ? selected?.startedAt
    : selected || local[target.id];
  const action = selected?.completed
    ? "Review"
    : canResume
      ? "Continue"
      : "Start";
  return (
    <>
      <PathHero
        track={track}
        href={destination(track.key, target.index)}
        locked={practice && !owner}
        action={
          practice && !owner
            ? "Sign in to practice"
            : action + (practice ? " hands-on" : " theory")
        }
      >
        {track.summary}
      </PathHero>
      <div className="path-controls">
        <div className="rc-segment" role="group" aria-label="Learning mode">
          <button aria-pressed={!practice} onClick={() => chooseMode(false)}>
            <BookOpen size={18} />
            Theory
          </button>
          <button aria-pressed={practice} onClick={() => chooseMode(true)}>
            <Code size={18} />
            Hands-on
            {!owner && (
              <LockSimple size={14} aria-label="Sign-in required to code" />
            )}
          </button>
        </div>
        <select
          className="part-select"
          aria-label="Choose part"
          value={q || all ? "all" : part.number}
          onChange={(e) =>
            selectPart(
              e.target.value === "all" ? "all" : Number(e.target.value),
            )
          }
        >
          <option value="all">All lessons</option>
          {parts.map((p) => (
            <option key={p.name} value={p.number}>
              Part {pad(p.number)} · {p.name}
            </option>
          ))}
        </select>
        <label className="path-search">
          <MagnifyingGlass size={18} />
          <input
            type="search"
            placeholder="Search all lessons"
            aria-label="Search all lessons"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {query && (
            <button aria-label="Clear search" onClick={() => search("")}>
              <X size={16} />
            </button>
          )}
        </label>
      </div>
      <div className="path-stage">
        <PartCard
          compact
          track={track}
          label={
            q || all
              ? track.name
              : "Part " + pad(part.number) + " of " + pad(parts.length)
          }
          title={q ? "Search results" : all ? "All lessons" : part.name}
        >
          <div className="part-meta" aria-live="polite">
            {matches.length} {matches.length === 1 ? "lesson" : "lessons"}
          </div>
          {!q && !all && <p>{part.summary}</p>}
          {marks && owner && (
            <>
              <ProgressLine
                value={completed}
                total={rows.length}
                label="Course progress"
                hue={track.color}
              />
              <small>
                {completed} / {rows.length} complete ·{" "}
                {progress.reduce((sum, r) => sum + r.xpEarned, 0)} XP
              </small>
            </>
          )}
          {!marks && <small>Progress unavailable</small>}
          {q ? (
            <button onClick={() => search("")}>
              Clear search <X size={16} />
            </button>
          ) : !all && part.number < parts.length ? (
            <button onClick={() => selectPart(part.number + 1)}>
              Next part <ArrowRight size={16} />
            </button>
          ) : (
            <Link href="/courses">
              All courses <ArrowRight size={16} />
            </Link>
          )}
        </PartCard>
        <ol className="path-list lesson-path">
          {matches.map((r) => {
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
              <li
                key={r.id}
                data-done={!!saved?.completed}
                data-current={target.id === r.id}
              >
                <Link prefetch={false} href={destination(track.key, r.index)}>
                  <span className="step-num">
                    {saved?.completed ? (
                      <CheckCircle size={24} />
                    ) : (
                      pad(r.index + 1)
                    )}
                  </span>
                  <span>
                    <strong>{r.name}</strong>
                    <small>
                      {q || all ? r.group : practice ? "Hands-on" : "Theory"}
                      {r.detail ? " · " + r.detail : ""}
                      {state ? " · " + state : ""}
                    </small>
                  </span>
                  {practice && !owner ? (
                    <LockSimple size={18} aria-label="Sign in to practice" />
                  ) : (
                    <CaretRight size={18} />
                  )}
                </Link>
              </li>
            );
          })}
          {!matches.length && (
            <li role="status">No lessons match “{query}”.</li>
          )}
        </ol>
      </div>
    </>
  );
}
