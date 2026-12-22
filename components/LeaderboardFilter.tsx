"use client";
import { useEffect, useRef, useState } from "react";
import { CaretDown, Check, MapPin } from "@phosphor-icons/react";
import { countries } from "@/lib/league";

export default function LeaderboardFilter({ city, counts }: { city: string; counts: Record<string, number> }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const go = (value: string) => { window.location.href = value ? `/leaderboard?city=${encodeURIComponent(value)}` : "/leaderboard"; };
  return (
    <div ref={ref} className="leaderboard-filter">
      <span className="reward-claim-text">City / Province</span>
      <button type="button" className="leaderboard-select" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        <img src="/flags/cambodia.svg" alt="" width={27} height={18} />
        <span>{city || "All Cambodia"}</span>
        <CaretDown size={18} weight="bold" />
      </button>
      {open && (
        <div className="leaderboard-menu" role="listbox" aria-label="Select city or province">
          {countries.map((country) => (
            <div key={country.code}>
              <div className="leaderboard-country">
                <img src={country.flag} alt="" width={27} height={18} />
                <strong>{country.name}</strong>
              </div>
              <button type="button" role="option" aria-selected={!city} className={!city ? "active" : ""} onClick={() => go("")}>
                <MapPin size={17} /> All {country.name} {!city && <Check size={17} weight="bold" />}
              </button>
              {country.cities.map((c) => (
                <button key={c} type="button" role="option" aria-selected={city === c} className={city === c ? "active" : ""} onClick={() => go(c)}>
                  <MapPin size={17} /> {c}{counts[c] ? ` · ${counts[c]}` : ""} {city === c && <Check size={17} weight="bold" />}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
