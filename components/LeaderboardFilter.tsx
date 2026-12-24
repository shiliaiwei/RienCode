"use client";
import { useRouter } from "next/navigation";
import { CaretDown } from "@phosphor-icons/react";
import { countries } from "@/lib/league";
import { rankingLink } from "@/lib/rankings";

export default function LeaderboardFilter({
  city,
  counts,
  view = "region",
}: {
  city: string;
  counts: Record<string, number>;
  view?: "region" | "github";
}) {
  const router = useRouter();
  return (
    <label className="leaderboard-filter">
      <img src={countries[0].flag} alt="" width={27} height={18} />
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
      <CaretDown aria-hidden size={17} weight="bold" />
    </label>
  );
}
