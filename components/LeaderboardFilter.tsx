"use client";
import { useRouter } from "next/navigation";
import { countries } from "@/lib/league";
import { rankingLink } from "@/lib/rankings";

export default function LeaderboardFilter({
  city,
  counts,
  view = "league",
}: {
  city: string;
  counts: Record<string, number>;
  view?: "league" | "github";
}) {
  const router = useRouter();
  return (
    <label className="leaderboard-filter">
      <select
        aria-label="Province or capital"
        value={city}
        onChange={(event) =>
          router.push(rankingLink(view, event.target.value), {
            scroll: false,
          })
        }
      >
        <option value="">All Cambodia</option>
        {countries.map((country) => (
          <optgroup key={country.code} label={country.name}>
            {country.provinces.map((name) => (
              <option key={name} value={name}>
                {name}
                {counts[name] ? " · " + counts[name] : ""}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
