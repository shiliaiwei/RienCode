"use client";
import Link from "@/components/LearningLink";
import { useEffect, useState, useRef } from "react";
import { CheckCircle, MagnifyingGlass } from "@phosphor-icons/react";
import { courseParts } from "@/lib/parts";
import { address, practiceAddress, type Track } from "@/lib/path";
import { outline, type Summary } from "@/lib/course-view";
import { pad } from "./PathUI";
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
  practice,
}: {
  track: Track;
  owner?: string;
  marks: Summary[] | null;
  focus: number;
  practice: boolean;
}) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = list.current;
    const active = box?.querySelector<HTMLElement>('[aria-current="step"]');
    if (box && active) {
      const top = active.offsetTop - box.clientHeight / 3;
      box.scrollTop = top < 50 ? 0 : top;
    }
  }, [focus, track.key]);
  const rows = outline(track.key);
  const parts = courseParts(track.key);
  const byId = new Map(marks?.map((m) => [m.lessonId, m]));
  const progress =
    marks?.filter((m) => rows.some((r) => r.id === m.lessonId)) ?? [];
  const completed = progress.filter((m) => m.completed).length;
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
  const q = normalize(query);
  return (
    <aside id="outline" className="study-outline" aria-label="Course outline">
      <h2>Course outline</h2>
      <p>{track.summary}</p>
      {owner && marks && (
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
      <label>
        <MagnifyingGlass size={18} />
        <input
          type="search"
          aria-label="Search lessons"
          placeholder="Search lessons"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div ref={list} className="study-scroll">
        {parts.map((part) => {
          const matches = part.items.filter((r) =>
            normalize(
              [r.index + 1, r.name, r.detail, r.group].join(" "),
            ).includes(q),
          );
          if (!matches.length) return null;
          return (
            <section key={part.id}>
              <h3>
                {pad(part.number)} · {part.name}
              </h3>
              <ol>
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
                    <li key={r.id}>
                      <Link
                        prefetch={false}
                        aria-current={r.index === focus ? "step" : undefined}
                        href={(practice ? practiceAddress : address)(
                          track.key,
                          r.index,
                        )}
                      >
                        <span>
                          {saved?.completed ? (
                            <CheckCircle size={18} />
                          ) : (
                            pad(r.index + 1)
                          )}
                        </span>
                        <div>
                          {r.name}
                          {r.detail && " · " + r.detail}
                          {state && <small>{state}</small>}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
        <p role="status">No lessons match “{query}”.</p>
      </div>
    </aside>
  );
}
