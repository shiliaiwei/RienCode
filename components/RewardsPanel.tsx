"use client";
import { duration } from "@/lib/activity";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cities, tier } from "@/lib/league";
import { lessonIndex } from "@/lib/path";
import { unlock, celebrate, rewardRequest } from "./Celebrate";
import type { ProfileData } from "./ProfileClient";

const lessons = lessonIndex();
export default function RewardsPanel({ data }: { data: ProfileData }) {
  const router = useRouter();
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const [form, setForm] = useState(data.league);
  const completed = data.history.filter(
    (h) => h.completed && lessons.has(h.lessonId),
  );
  const due = completed.filter((h) => !h.claimed);
  async function save(action: string, id = "") {
    if (action === "claim") unlock();
    setBusy(true);
    try {
      const result = await rewardRequest({ action, id, ...form });
      if (result.claimed) celebrate();
      if (action === "leave") setForm({ alias: "", city: "", school: "" });
      setMessage(
        action === "claim"
          ? result.claimed
            ? "Bonus claimed · +5 XP · Level " + result.level
            : "Already claimed"
          : action === "leave"
            ? "Left the league"
            : "League profile saved",
      );
      router.refresh();
    } catch {
      setMessage("Could not save. Check your sign-in and field values.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="reward-claim-panel my-6 grid gap-4 rounded-2xl border border-kumo-line bg-kumo-base p-5">
      <div className="flex flex-wrap justify-between gap-3">
        <strong style={{ color: tier(data.level)[1] }}>
          Level {data.level}
        </strong>
        <span>
          {data.xp} XP · {100 - (data.xp % 100)} XP to next level
        </span>
      </div>
      <progress
        className="w-full"
        aria-label="Level progress"
        max={100}
        value={data.xp % 100}
        style={{ accentColor: tier(data.level)[1] }}
      />
      <div className="flex flex-wrap gap-4">
        {duration(
          data.siteSeconds + data.history.reduce((n, r) => n + r.seconds, 0),
        )}{" "}
        active · {data.history.reduce((n, r) => n + r.steps, 0)} mission rewards
        · {completed.length} lessons · {completed.length - due.length} bonuses
        claimed
      </div>
      {due.length > 0 && (
        <details open>
          <summary>{due.length} bonuses available</summary>
          <div className="max-h-52 overflow-auto">
            {due.map((h) => (
              <div
                key={h.lessonId}
                className="flex items-center justify-between gap-2 border-t border-kumo-line py-3"
              >
                {lessons.get(h.lessonId)?.track.name} ·{" "}
                {lessons.get(h.lessonId)?.drill.title}
                <button
                  className="reward-claim-text shrink-0 rounded-md bg-blue-600 px-3 py-2"
                  disabled={busy}
                  onClick={() => save("claim", h.lessonId)}
                >
                  Claim 5 XP
                </button>
              </div>
            ))}
          </div>
        </details>
      )}
      <div className="flex flex-wrap justify-between gap-2">
        <strong className="cambodia-region"><img src="/flags/cambodia.svg" alt="Cambodia flag" width={36} height={24}/>Cambodia league</strong>
        <Link className="reward-claim-text underline" href="/leaderboard">
          View rankings
        </Link>
      </div>
      <details>
        <summary>
          {data.league.city ? "Manage league membership" : "Join the league"}
        </summary>
        <form
          className="mt-3 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            save("join");
          }}
        >
          <p className="text-sm">
            Your nickname and scores will be public. Your city and optional
            school count toward group rankings. Use a nickname without personal
            details.
          </p>
          <div className="grid gap-3 md:grid-cols-3">
            <input
              className="min-w-0 rounded-lg border border-kumo-line p-2"
              aria-label="Public nickname"
              required
              placeholder="Public nickname"
              minLength={2}
              maxLength={24}
              value={form.alias}
              onChange={(e) => setForm({ ...form, alias: e.target.value })}
            />
            <select
              className="min-w-0 rounded-lg border border-kumo-line bg-kumo-base p-2"
              aria-label="Cambodian city"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            >
              <option value="">Select city</option>
              {cities.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              className="min-w-0 rounded-lg border border-kumo-line p-2"
              aria-label="School"
              placeholder="School (optional)"
              maxLength={80}
              value={form.school}
              onChange={(e) => setForm({ ...form, school: e.target.value })}
            />
          </div>
          <div className="flex gap-4">
            <button
              disabled={busy}
              className="reward-claim-text rounded-lg bg-blue-600 px-4 py-2"
            >
              {data.league.city ? "Update" : "Join league"}
            </button>
            {data.league.city && (
              <button
                type="button"
                disabled={busy}
                onClick={() => save("leave")}
              >
                Leave league
              </button>
            )}
          </div>
        </form>
      </details>
      <div role="status">{message}</div>
    </section>
  );
}
