"use client";
import Link from "@/components/LearningLink";
import { useEffect, useState, useRef } from "react";
import { CheckCircle, FileText, BookOpen } from "@phosphor-icons/react";
import { courseParts } from "@/lib/parts";
import { address, type Track } from "@/lib/path";
import { outline } from "@/lib/course-view";
import { pad } from "./PathUI";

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

  return (
    <aside id="outline" className="study-outline" aria-label="Course outline">
      <h2>Lessons</h2>
      <small>
        {unavailable
          ? "History unavailable"
          : seen.size + " of " + rows.length + " viewed"}
      </small>
      <div ref={list} className="study-scroll">
        {parts.map((part) => {
          return (
            <section key={part.id}>
              <h3>
                {pad(part.number)} · {part.name}
              </h3>
              <ol>
                {part.items.map((r) => {
                  return (
                    <li key={r.id}>
                      <Link
                        prefetch={false}
                        aria-current={r.index === focus ? "step" : undefined}
                        href={address(track.key, r.index)}
                      >
                        <span>
                          {r.index === focus ? (
                            <BookOpen size={16} aria-label="Current lesson" />
                          ) : seen.has(r.id) ? (
                            <CheckCircle size={16} aria-label="Viewed" />
                          ) : (
                            <FileText size={16} aria-hidden />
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
      </div>
    </aside>
  );
}
