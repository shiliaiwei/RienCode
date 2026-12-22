"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { address, lessonId } from "@/lib/path";
export default function Syllabus({
  course,
  rows,
  owner,
}: {
  course: string;
  rows: { group: string; title: string }[];
  owner?: string;
}) {
  const [xp, setXp] = useState(0);
  const [marks, set] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!owner) {
      const read: Record<string, string> = {};
      try {
        rows.forEach((_, i) => {
          const id = lessonId(course, i);
          if (localStorage.getItem("riencode:read:" + id)) read[id] = "Viewed";
        });
      } catch {}
      set(read);
      return;
    }
    let active = true;
    async function refresh() {
      const next: Record<string, string> = {};
      rows.forEach((_, i) => {
        const id = lessonId(course, i);
        try {
          const entry = JSON.parse(
            localStorage.getItem("riencode:html-path:v1:" + owner) || "{}",
          )[id];
          if (
            entry ||
            localStorage.getItem("riencode:workspace:" + owner + ":" + id)
          )
            next[id] = entry?.done ? "Completed" : "Resume";
        } catch {}
      });
      try {
        const response = await fetch("/api/progress", { cache: "no-store" });
        if (response.ok) {
          let earned = 0;
          for (const r of (await response.json()).progress || []) {
            if (!r.lessonId.startsWith(course + "-")) continue;
            earned += r.xpEarned;
            next[r.lessonId] = r.completed
              ? "Completed"
              : r.steps
                ? "1/2 missions"
                : next[r.lessonId] || (r.startedAt ? "In progress" : "Viewed");
          }
          if (active) setXp(earned);
        }
      } catch {}
      if (active) set(next);
    }
    refresh();
    window.addEventListener("pageshow", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [owner, rows, course]);
  const count = rows.filter(
    (_, i) => marks[lessonId(course, i)] === "Completed",
  ).length;
  return (
    <>
      <div className="progress-line">
        <b>
          {owner
            ? count + " of " + rows.length + " complete"
            : rows.length + " lessons"}
        </b>
        {owner ? (
          <>
            <progress
              value={count}
              max={rows.length}
              aria-label="Course progress"
            />
            <span>{xp} XP</span>
          </>
        ) : (
          <span>Sign in to practice and save progress.</span>
        )}
      </div>
      {Array.from(new Set(rows.map((r) => r.group))).map((group) => (
        <section key={group}>
          <h2>{group}</h2>
          {rows.map((r, i) =>
            r.group === group ? (
              <Link
                className="lesson-line"
                key={i}
                href={address(course, i)}
                prefetch={false}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                <b>{r.title}</b>
                <strong className="hands-on">{marks[lessonId(course, i)] || "Hands-on"}</strong>
              </Link>
            ) : null,
          )}
        </section>
      ))}
    </>
  );
}
