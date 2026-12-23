"use client";
import { useState } from "react";
import { duration } from "@/lib/activity";
import { levelTier } from "@/lib/league";
import {
  bounds,
  clock,
  describeTime,
  totals,
  type ActivitySeries,
  type Bucket,
} from "@/lib/profile-activity";
import type { ProfileData } from "./ProfileClient";

function eventLabel(a: Bucket) {
  return (
    a.actions + " event" + (a.actions === 1 ? "" : "s") + " · " + a.xp + " XP"
  );
}

function ActivityGrid({ activity }: { activity: ActivitySeries }) {
  const [hourly, setHourly] = useState(true);
  const [at, choose] = useState<number>();
  const series = hourly ? activity.hours : activity.days;
  const stats = totals(series);
  const selected = series.find((b) => b.at === at) ?? series[series.length - 1];
  const start = describeTime(series[0].at, false);
  const end = describeTime(selected.at, hourly);
  const thresholds = hourly ? [1, 3, 6, 10] : [1, 6, 12, 20];
  const band = (count: number) =>
    thresholds.filter((min) => count >= min).length;
  return (
    <section className="pu-activity">
      <div className="pu-row">
        <h3>Activity log</h3>
        <div className="pu-choice">
          {[true, false].map((h) => (
            <button
              key={String(h)}
              aria-pressed={hourly === h}
              onClick={() => {
                setHourly(h);
                choose(undefined);
              }}
            >
              {h ? "24h" : "13 weeks"}
            </button>
          ))}
        </div>
      </div>
      <div className="pu-numbers">
        <span>
          <b>{stats.actions}</b> {stats.actions === 1 ? "event" : "events"}
        </span>
        <span>
          <b>{stats.xp}</b> XP
        </span>
        <span>
          <b>{stats.lessons}</b> {stats.lessons === 1 ? "lesson" : "lessons"}
        </span>
      </div>
      <div className="pu-chart">
        <div className="pu-axis" aria-hidden="true">
          {(hourly
            ? [clock(series[0].at), clock(series[12].at)]
            : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
          ).map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div
          className="pu-calendar"
          data-hours={hourly}
          role="group"
          aria-label={
            hourly
              ? "Last 24 hours, by hour"
              : "Daily events, weeks start on Monday"
          }
        >
          {series.map((a, i) => (
            <button
              key={a.at}
              type="button"
              aria-pressed={a === selected}
              tabIndex={a === selected ? 0 : -1}
              aria-label={describeTime(a.at, hourly) + " · " + eventLabel(a)}
              onKeyDown={(e) => {
                const delta: Record<string, number> = {
                  ArrowLeft: hourly ? -1 : -7,
                  ArrowRight: hourly ? 1 : 7,
                  ArrowUp: hourly ? -12 : -1,
                  ArrowDown: hourly ? 12 : 1,
                };
                if (!(e.key in delta)) return;
                e.preventDefault();
                const next = i + delta[e.key];
                if (series[next])
                  (
                    e.currentTarget.parentElement?.children[next] as HTMLElement
                  )?.focus();
              }}
              onFocus={() => choose(a.at)}
              onClick={() => choose(a.at)}
              data-band={band(a.actions)}
            />
          ))}
        </div>
      </div>
      <div className="pu-row pu-legend">
        <span>
          {start} → {describeTime(activity.asOf, false)} ICT
        </span>
        <span>
          Less{" "}
          {[0, 1, 2, 3, 4].map((n) => (
            <i key={n} data-band={n} />
          ))}{" "}
          More
        </span>
      </div>
      <div className="pu-row pu-readout" aria-live="polite">
        <span>{end}</span>
        <b>{eventLabel(selected)}</b>
      </div>
    </section>
  );
}

type Props = Pick<
  ProfileData,
  | "xp"
  | "streak"
  | "history"
  | "lessonsDone"
  | "activity"
  | "level"
  | "siteSeconds"
>;
export default function ProfileActivity({ data }: { data: Props }) {
  const [week, setWeek] = useState(false);
  const start = bounds(data.activity.asOf).week;
  const stats = week
    ? totals(data.activity.days.filter((b) => b.at >= start))
    : {
        lessons: data.lessonsDone,
        missions: data.history.reduce((s, h) => s + h.steps, 0),
        xp: data.xp,
      };
  const seconds = data.history.reduce((s, h) => s + h.seconds, 0);
  const pct = data.xp % 100;
  return (
    <div className="pu-metrics">
      <section className="pu-level">
        <h3>Level {data.level}</h3>
        <div className="pu-ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle
              cx="60"
              cy="60"
              r="57"
              fill="none"
              stroke="#477779"
              strokeDasharray="1 5"
            />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#183238"
              strokeWidth="6"
            />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#65f4e5"
              strokeWidth="6"
              pathLength="100"
              strokeDasharray={pct + " 100"}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
          </svg>
          <strong>
            {data.xp.toLocaleString("en-US")}
            <small>XP</small>
          </strong>
        </div>
        <b>{levelTier(data.level).name}</b>
        <small>
          {100 - pct} XP to level {data.level + 1}
        </small>
      </section>
      <section className="pu-stats">
        <div className="pu-choice">
          {[false, true].map((w) => (
            <button
              key={String(w)}
              aria-pressed={week === w}
              onClick={() => setWeek(w)}
            >
              {w ? "This week" : "Total"}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <div className="pu-row">
            <span>Lessons</span>
            <b>{stats.lessons}</b>
          </div>
          <div className="pu-row">
            <span>Exercises</span>
            <b>{stats.missions}</b>
          </div>
          <div className="pu-row">
            <span>XP</span>
            <b>{stats.xp}</b>
          </div>
        </div>
        <div className="pu-duration">
          <small>
            Study time <b>{duration(seconds)}</b>
          </small>
          <small>
            Browsing <b>{duration(data.siteSeconds)}</b>
          </small>
          <small>
            Daily practice <b>{data.streak}</b>
          </small>
          <small>
            XP days <b>{data.activity.xpDays}</b>
          </small>
        </div>
      </section>
      <ActivityGrid activity={data.activity} />
    </div>
  );
}
