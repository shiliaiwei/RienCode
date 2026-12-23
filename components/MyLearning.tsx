"use client";
import { useEffect, useState } from "react";
import Link from "@/components/LearningLink";
import { address, practiceAddress, lessonIndex } from "@/lib/path";
import { activities, duration, pageNames } from "@/lib/activity";
import {
  ArrowRight,
  Trophy,
  Fire,
  CheckCircle,
  Lightning,
} from "@phosphor-icons/react";
import type { DashboardData } from "@/lib/dashboard";
import { Terrain } from "./ValleyHome";
import TrackProgress from "./TrackProgress";
import { LoadingLine, ProgressLine } from "./LearningUI";
import { lessonName } from "@/lib/course-view";
const lessons = lessonIndex();
function count(n: number, noun: string) {
  return n.toLocaleString() + " " + noun + (n === 1 ? "" : "s");
}
export default function MyLearning() {
  const [data, setData] = useState<DashboardData>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let request: AbortController | undefined;
    async function load() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      try {
        const response = await fetch("/api/progress?history=1", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw Error();
        const result = await response.json();
        if (!result.saved) throw Error();
        if (!controller.signal.aborted) {
          setData(result);
          setFailed(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setData(undefined);
          setFailed(true);
        }
      }
    }
    function accountChanged() {
      setData(undefined);
      void load();
    }
    void load();
    window.addEventListener("focus", accountChanged);
    window.addEventListener("riencode:account", accountChanged);
    return () => {
      request?.abort();
      window.removeEventListener("focus", accountChanged);
      window.removeEventListener("riencode:account", accountChanged);
    };
  }, []);
  if (!data)
    return (
      <div className="rc-account">
        {failed ? (
          <p role="status">Account progress is unavailable.</p>
        ) : (
          <LoadingLine label="Loading progress…" />
        )}
      </div>
    );
  const { summary, history } = data;
  const kh = data.lang === "kh";
  const next = summary?.next;
  const target = next && lessons.get(next.lessonId);
  const cards = summary
    ? [
        {
          Icon: Trophy,
          label: kh ? "ពិន្ទុសរុប" : "Total score",
          value: summary.score.toLocaleString(),
        },
        {
          Icon: CheckCircle,
          label: kh ? "មេរៀនបានបញ្ចប់" : "Lessons complete",
          value: summary.completed,
        },
        { Icon: Lightning, label: kh ? "កម្រិត" : "Level", value: summary.level },
        {
          Icon: Fire,
          label: kh ? "ថ្ងៃជាប់គ្នា" : "Day streak",
          value: summary.streak,
        },
      ]
    : [];
  return (
    <div className="rc-account" lang={kh ? "km" : "en"}>
      <div className="rc-banner rc-panel rc-interactive-banner">
        <div>
          {target && (
            <span>
              {target.track.name} · {kh ? "មេរៀន" : "Lesson"} {target.index + 1}
            </span>
          )}
          <h1>
            {target
              ? lessonName(target.drill)
              : kh
                ? "ការសិក្សារបស់ខ្ញុំ"
                : "My learning"}
          </h1>
          {next && target ? (
            <div className="rc-resume">
              <ProgressLine
                value={next.steps}
                total={2}
                label="Lesson progress"
              />
              <span>
                {next.steps}/2 {kh ? "បេសកកម្ម" : "missions"}
              </span>
            </div>
          ) : (
            summary && (
              <p>
                {kh
                  ? "បានបញ្ចប់ " +
                    summary.completed +
                    " ក្នុងចំណោម " +
                    lessons.size +
                    " មេរៀន"
                  : summary.completed +
                    " of " +
                    lessons.size +
                    " lessons complete"}
              </p>
            )
          )}
          <Link
            className="rc-primary"
            href={
              target && next
                ? (next.started ? practiceAddress : address)(
                    target.track.key,
                    target.index,
                  )
                : "/courses"
            }
          >
            {target
              ? kh
                ? "បន្តមេរៀន"
                : "Continue lesson"
              : kh
                ? "ជ្រើសរើសវគ្គសិក្សា"
                : "Choose a course"}
            <ArrowRight size={17} />
          </Link>
        </div>
        <Terrain />
      </div>
      {summary && (
        <>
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
            <h2>{kh ? "វឌ្ឍនភាពនៃវគ្គសិក្សា" : "Course progress"}</h2>
            <Link href="/profile" className="rc-row">
              {kh ? "មើលប្រវត្តិរូប" : "View profile"} <ArrowRight size={16} />
            </Link>
          </div>
          <TrackProgress done={summary.courses} kh={kh} />
        </>
      )}
      {data.reminder && (
        <p lang={kh ? "km" : "en"} className="rc-row">
          <Lightning size={18} />
          {kh ? "គោលដៅថ្ងៃនេះ" : "Today’s goal"} · {data.reminder.earned} /{" "}
          {data.reminder.goal} XP
        </p>
      )}
      {history && <DashboardHistory history={history} kh={kh} />}
    </div>
  );
}

function DashboardHistory({
  history,
  kh,
}: {
  kh: boolean;
  history: NonNullable<DashboardData["history"]>;
}) {
  const { rows, recent, siteSeconds: site } = history;
  const read = rows.reduce((s, r) => s + r.readingSeconds, 0);
  const practice = rows.reduce((s, r) => s + r.practiceSeconds, 0);
  const totalTime = site + read + practice;
  return (
    <div className="rc-detail-grid">
      <section className="rc-panel rc-breakdown">
        <div className="rc-titlebar">
          <h2>{kh ? "រយៈពេលសកម្ម" : "Active time"}</h2>
          <strong>{duration(totalTime)}</strong>
        </div>
        {(
          [
            [kh ? "អនុវត្ត" : "Practice", practice],
            [kh ? "អាន" : "Reading", read],
            [kh ? "ទំព័រផ្សេងៗ" : "Other pages", site],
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
        <h2>{kh ? "សកម្មភាព" : "Activity"}</h2>
        <p>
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
              {kh ? "ប្រវត្តិមេរៀន" : "Lesson history"}
            </summary>
            <div className="grid max-h-96 overflow-auto">
              {rows.map((r) => {
                const l = lessons.get(r.lessonId)!;
                return (
                  <Link
                    key={r.lessonId}
                    href={(r.started ? practiceAddress : address)(
                      l.track.key,
                      l.index,
                    )}
                    className="grid gap-1 border-t border-kumo-line py-3"
                  >
                    <strong>
                      {l.track.name} · {lessonName(l.drill)}
                    </strong>
                    <span>{new Date(r.updatedAt).toLocaleString()}</span>
                    <span className="text-sm">
                      {duration(r.readingSeconds + r.practiceSeconds)} ·{" "}
                      {count(r.views, "view")} · {count(r.attempts, "attempt")}{" "}
                      · {count(r.hints, "hint")} · {count(r.runs, "run")}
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
              {kh ? "សកម្មភាពថ្មីៗ" : "Recent activity"}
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
                      {event.seconds > 0 ? " · " + duration(event.seconds) : ""}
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
  );
}
