"use client";
import Link from "@/components/LearningLink";
import { useEffect, useState, useRef } from "react";
import { Check, MagnifyingGlass } from "@phosphor-icons/react";
import { courseParts } from "@/lib/parts";
import { address, type Track } from "@/lib/path";
import { outline } from "@/lib/course-view";
import { pad } from "./PathUI";

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[-_:]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
export default function Syllabus({
  track,
  owner,
  viewed,
  unavailable,
  focus,
}: {
  track: Track;
  owner?: string;
  viewed: string[];
  unavailable: boolean;
  focus: number;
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
  const [query, search] = useState("");
  const [local, setLocal] = useState<string[]>([]);
  useEffect(() => {
    if (owner) return;
    try {
      setLocal(
        outline(track.key)
          .filter((r) => localStorage.getItem("riencode:read:" + r.id))
          .map((r) => r.id),
      );
    } catch {}
  }, [track.key, owner, focus]);
  const seen = new Set([...(owner ? viewed : local), rows[focus].id]);
  const q = normalize(query);
  return (
    <aside id="outline" className="study-outline" aria-label="Course outline">
      <h2>Lessons</h2>
      <small>
        {unavailable
          ? "History unavailable"
          : seen.size + " of " + rows.length + " viewed"}
      </small>
      <label>
        <MagnifyingGlass size={18} />
        <input
          type="search"
          aria-label="Search lessons"
          placeholder="Find a lesson"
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
                  return (
                    <li key={r.id}>
                      <Link
                        prefetch={false}
                        aria-current={r.index === focus ? "step" : undefined}
                        href={address(track.key, r.index)}
                      >
                        <span>
                          {seen.has(r.id) ? (
                            <Check size={14} aria-label="Viewed" />
                          ) : (
                            pad(r.index + 1)
                          )}
                        </span>
                        <div>{r.name}</div>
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
