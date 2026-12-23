"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cities } from "@/lib/league";
import { rewardRequest } from "./Celebrate";
import type { ProfileData } from "./ProfileClient";

export default function RewardsPanel({ data }: { data: ProfileData }) {
  const router = useRouter();
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const [form, setForm] = useState(data.league);
  async function save(action: "join" | "leave") {
    setBusy(true);
    try {
      await rewardRequest({ action, ...form });
      if (action === "leave") setForm({ alias: "", city: "", school: "" });
      setMessage(
        action === "leave"
          ? "League details removed."
          : "League details saved.",
      );
      router.refresh();
    } catch {
      setMessage("Could not save. Check your nickname, city and sign-in.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="rc-panel rc-league">
      <div className="flex flex-wrap justify-between gap-2">
        <strong className="rc-row">
          <img
            src="/flags/cambodia.svg"
            alt="Cambodia flag"
            width={36}
            height={24}
          />
          Cambodia league
        </strong>
        <Link className="rc-text-link" href="/leaderboard?view=league">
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
            Use a public nickname. Your school stays private.{" "}
            <Link href="/settings#privacy" className="rc-text-link">
              {data.isPublic && data.showInRankings
                ? data.showRegion
                  ? "Regional rankings on"
                  : "Regional rankings off"
                : "Leaderboard hidden"}
            </Link>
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
            <button disabled={busy} className="rc-primary">
              {data.league.city ? "Update" : "Join league"}
            </button>
            {data.league.city && (
              <button
                type="button"
                disabled={busy}
                onClick={() => save("leave")}
              >
                Remove league details
              </button>
            )}
          </div>
        </form>
      </details>
      <div role="status">{message}</div>
    </section>
  );
}
