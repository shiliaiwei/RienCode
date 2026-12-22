"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  address,
  practiceAddress,
  lessonIndex,
  tracks,
  catalog,
} from "@/lib/path";
import { activities, duration, pageNames, type Action } from "@/lib/activity";
const lessons = lessonIndex();
type Row = {
  steps: number;
  readingSeconds: number;
  practiceSeconds: number;
  claimedAt: string | null;
  lessonId: string;
  updatedAt: string;
  completed: boolean;
  startedAt: string | null;
  views: number;
  attempts: number;
  runs: number;
  hints: number;
  xpEarned: number;
};
export default function MyLearning() {
  const [site, setSite] = useState(0);
  const [recent, setRecent] = useState<
    { target: string; seconds: number; action: Action; createdAt: string }[]
  >([]);
  const [rows, set] = useState<Row[]>([]),
    [msg, status] = useState("Loading progress…");
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/progress?history=1", {
          cache: "no-store",
        });
        const data = await res.json();
        if (!data.saved) throw Error();
        setSite(data.siteSeconds || 0);
        setRecent(data.recent || []);
        set(data.progress.filter((r: Row) => lessons.has(r.lessonId)));
        status("");
      } catch {
        status("Account progress is unavailable.");
      }
    }
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, []);
  const read = rows.reduce((s, r) => s + r.readingSeconds, 0),
    practice = rows.reduce((s, r) => s + r.practiceSeconds, 0);
  const done = rows.filter((r) => r.completed);
  const next =
    rows.find((r) => !r.completed && r.startedAt) ??
    rows.find((r) => !r.completed);
  const target = next && lessons.get(next.lessonId);
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">My learning</h1>
        {target && (
          <Link
            className="underline"
            href={(next.startedAt ? practiceAddress : address)(
              target.track.key,
              target.index,
            )}
          >
            Resume {target.track.name} · {target.drill.title}
          </Link>
        )}
      </div>
      {msg ? (
        <p>{msg}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["Active time", site + read + practice],
              ["Practice", practice],
              ["Hands-on", read],
              ["Other pages", site],
            ].map(([name, seconds]) => (
              <div
                key={name}
                className="grid gap-1 rounded-xl border border-kumo-line bg-kumo-base p-3"
              >
                <span>{name}</span>
                <strong className="text-xl">{duration(Number(seconds))}</strong>
              </div>
            ))}
          </div>
          <p>
            {done.length} lessons completed ·{" "}
            {rows.reduce((n, r) => n + r.steps, 0)} missions ·{" "}
            {rows.reduce((sum, r) => sum + r.xpEarned, 0)} XP ·{" "}
            {rows.reduce((sum, r) => sum + r.attempts, 0)} attempts
          </p>
          <Link className="underline" href="/profile">
            {done.filter((r) => !r.claimedAt).length} unclaimed bonuses · View
            rewards
          </Link>
          <div className="grid gap-4 md:grid-cols-3">
            {tracks.map((t) => {
              const count = done.filter((r) =>
                  r.lessonId.startsWith(t.key + "-"),
                ).length,
                total = catalog(t.key).length;
              return (
                <Link
                  key={t.key}
                  href={"/courses/" + t.key}
                  className="kumo-double grid gap-3 rounded-xl bg-kumo-base p-5"
                >
                  <strong>{t.name}</strong>
                  <progress
                    className="w-full"
                    value={count}
                    max={total}
                    aria-label={t.name}
                  />
                  <span>
                    {count} of {total} completed
                  </span>
                </Link>
              );
            })}
          </div>
          {rows.length > 0 && (
            <details open>
              <summary className="cursor-pointer py-3 font-semibold">
                Lesson history
              </summary>
              <div className="grid max-h-96 overflow-auto">
                {rows.map((r) => {
                  const l = lessons.get(r.lessonId)!;
                  return (
                    <Link
                      key={r.lessonId}
                      href={(r.startedAt ? practiceAddress : address)(
                        l.track.key,
                        l.index,
                      )}
                      className="grid gap-1 border-t border-kumo-line py-3"
                    >
                      <strong>
                        {l.track.name} · {l.drill.title}
                      </strong>
                      <span>
                        {r.completed
                          ? "Completed"
                          : r.startedAt
                            ? "In progress"
                            : "Viewed"}{" "}
                        · {new Date(r.updatedAt).toLocaleString()} ·{" "}
                        {r.xpEarned} XP
                      </span>
                      <span className="text-sm">
                        {duration(r.readingSeconds + r.practiceSeconds)} ·{" "}
                        {r.steps} of 2 missions · {r.views} views · {r.attempts}{" "}
                        checks · {r.hints} hints · {r.runs} runs
                      </span>
                    </Link>
                  );
                })}
              </div>
            </details>
          )}
          {recent.length > 0 && (
            <details>
              <summary className="cursor-pointer py-3 font-semibold">
                Recent activity
              </summary>
              <ol className="grid max-h-96 overflow-auto">
                {recent.map((event, i) => {
                  const l = lessons.get(event.target);
                  return (
                    <li
                      key={i}
                      className="flex flex-wrap justify-between gap-2 border-t border-kumo-line py-2"
                    >
                      <span>
                        {activities[event.action]} ·{" "}
                        {l
                          ? l.track.name + " · " + l.drill.title
                          : pageNames[event.target]}
                        {event.seconds > 0
                          ? " · " + duration(event.seconds)
                          : ""}
                      </span>
                      <time dateTime={event.createdAt}>
                        {new Date(event.createdAt).toLocaleString()}
                      </time>
                    </li>
                  );
                })}
              </ol>
            </details>
          )}
        </>
      )}
    </div>
  );
}
