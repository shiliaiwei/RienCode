"use client";
import { useEffect, useState } from "react";
import Link from "@/components/LearningLink";
import { address, practiceAddress, lessonIndex, tracks } from "@/lib/path";
import { activities, duration, pageNames, type Action } from "@/lib/activity";
import {
  ArrowRight,
  Clock,
  Fire,
  CheckCircle,
  Lightning,
} from "@phosphor-icons/react";
import { Terrain } from "./ValleyHome";
import TrackProgress from "./TrackProgress";
import { LoadingLine, ProgressLine } from "./LearningUI";
import { lessonName } from "@/lib/course-view";
const lessons = lessonIndex();
function count(n: number, noun: string) {
  return n.toLocaleString() + " " + noun + (n === 1 ? "" : "s");
}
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
  const [user, setUser] = useState<{
    xp: number;
    streak: number;
    level: number;
  }>();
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
        setUser(data.user);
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
  const counts = Object.fromEntries(
    tracks.map((t) => [
      t.key,
      done.filter((r) => r.lessonId.startsWith(t.key + "-")).length,
    ]),
  );
  const totalTime = site + read + practice;
  if (msg)
    return (
      <div className="rc-account">
        {msg.includes("Loading") ? (
          <LoadingLine label={msg} />
        ) : (
          <p role="status">{msg}</p>
        )}
      </div>
    );
  const cards = [
    { Icon: Clock, label: "Active time", value: duration(totalTime) },
    { Icon: CheckCircle, label: "Lessons complete", value: done.length },
    {
      Icon: Lightning,
      label: "Total XP",
      value: user?.xp.toLocaleString() ?? "—",
    },
    { Icon: Fire, label: "Day streak", value: user?.streak ?? "—" },
  ];
  return (
    <div className="rc-account">
      <div className="rc-banner rc-panel rc-interactive-banner">
        <div>
          {target && (
            <span>
              {target.track.name} · Lesson {target.index + 1}
            </span>
          )}
          <h1>{target ? lessonName(target.drill) : "My learning"}</h1>
          {next && target ? (
            <div className="rc-resume">
              <ProgressLine
                value={next.steps}
                total={2}
                label="Lesson progress"
              />
              <span>{next.steps}/2 missions</span>
            </div>
          ) : (
            <p>
              {done.length} of {lessons.size} lessons complete
            </p>
          )}
          <Link
            className="rc-primary"
            href={
              target && next
                ? (next.startedAt ? practiceAddress : address)(
                    target.track.key,
                    target.index,
                  )
                : "/courses"
            }
          >
            {target ? "Continue lesson" : "Choose a course"}
            <ArrowRight size={17} />
          </Link>
        </div>
        <Terrain />
      </div>
      <div className="rc-numbers rc-panel">
        {cards.map(({ Icon, label, value }) => (
          <div key={label}>
            <span className="rc-row">
              <Icon size={19} />
              {label}
            </span>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <div className="rc-titlebar">
        <h2>Course progress</h2>
        <Link href="/profile" className="rc-row">
          View profile <ArrowRight size={16} />
        </Link>
      </div>
      <TrackProgress done={counts} />
      <div className="rc-detail-grid">
        <section className="rc-panel rc-breakdown">
          <h2>Active time</h2>
          {(
            [
              ["Practice", practice],
              ["Reading", read],
              ["Other pages", site],
            ] as const
          ).map(([name, n]) => (
            <div key={name}>
              <div className="rc-titlebar">
                <span>{name}</span>
                <strong>{duration(n)}</strong>
              </div>
              <ProgressLine
                value={n}
                total={Math.max(1, totalTime)}
                label={name + " seconds"}
              />
            </div>
          ))}
        </section>
        <section className="rc-panel rc-history">
          <h2>Activity</h2>
          <p>
            {count(
              rows.reduce((n, r) => n + r.steps, 0),
              "mission",
            )}{" "}
            ·{" "}
            {count(
              rows.reduce((n, r) => n + r.attempts, 0),
              "attempt",
            )}{" "}
            ·{" "}
            {count(
              rows.reduce((n, r) => n + r.hints, 0),
              "hint",
            )}
          </p>
          {rows.length > 0 && (
            <details>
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
                        {l.track.name} · {lessonName(l.drill)}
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
                        {r.steps} of 2 missions · {count(r.views, "view")} ·{" "}
                        {count(r.attempts, "attempt")} ·{" "}
                        {count(r.hints, "hint")} · {count(r.runs, "run")}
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
        </section>
      </div>
    </div>
  );
}
