"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, LockSimple } from "@phosphor-icons/react";
import { badgeBand, badgeBands } from "@/lib/level-badges";
import LevelBadge from "./LevelBadge";
import type { ProfileData } from "./ProfileClient";

type Stats = Pick<ProfileData, "owner" | "level" | "xp" | "claimedLevel">;
type Props = { data: Stats; onClaim: (level: number) => void };

function Levels({ data, action }: { data: Stats; action: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const current = badgeBand(data.level);
  return (
    <>
      <button
        data-cli="compact"
        className="lb-browse"
        type="button"
        aria-haspopup="dialog"
        aria-label={`Level ${data.level}, view all level badges`}
        onClick={() => {
          setOpen(true);
          ref.current?.showModal();
        }}
      >
        Level {data.level} </button>
      <dialog
        className="lb-catalog"
        ref={ref}
        aria-labelledby="lb-heading"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
      >
        <div>
          <header>
            <div>
              <h2 id="lb-heading">Level badges</h2>
              <small>
                Level {data.level} · {data.xp.toLocaleString("en-US")} XP
              </small>
            </div>
            <button
              data-cli="compact"
              type="button"
              aria-label="Close level badges"
              onClick={() => ref.current?.close()}
            >
              Close
            </button>
          </header>
          {open && (
            <table>
              <thead>
                <tr>
                  <th>Level</th>
                  <th>Badge</th>
                  <th>Start XP</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {badgeBands.map((band, i) => {
                  const end = badgeBands[i + 1]?.min;
                  const locked = data.level < band.min;
                  const target = Math.max(
                    band.min,
                    Math.min(data.level, end ? end - 1 : data.level),
                  );
                  const claimed = data.claimedLevel >= target;
                  return (
                    <tr
                      key={band.min}
                      aria-current={band === current ? "step" : undefined}
                    >
                      <th scope="row">
                        {band.min}
                        {end ? "–" + (end - 1) : "+"}
                      </th>
                      <td>
                        <LevelBadge level={target} />
                      </td>
                      <td>{((band.min - 1) * 100).toLocaleString("en-US")}</td>
                      <td>
                        {locked ? (
                          <LockSimple size={16} aria-label="Locked" />
                        ) : claimed ? (
                          <CheckCircle size={18} aria-label="Claimed" />
                        ) : (
                          "Ready"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {open && <footer>{action}</footer>}
        </div>
      </dialog>
    </>
  );
}

export default function ProfileLevels({ data, onClaim }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const { xp, level, claimedLevel, owner } = data;
  const claimed = claimedLevel >= level;
  const progress = xp % 100;

  async function claim() {
    if (pending || claimed) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/level", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner, level }),
      });
      if ([400, 401, 409].includes(response.status)) {
        router.refresh();
        setError("Profile changed. Check your level and try again.");
        return;
      }
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (!result.saved || result.claimedLevel !== level) throw new Error();
      onClaim(result.claimedLevel);
      router.refresh();
    } catch {
      setError("Couldn’t save your badge. Try again.");
    } finally {
      setPending(false);
    }
  }

  function action(catalog = false) {
    const label =
      catalog && level - claimedLevel > 1
        ? "Claim through level "
        : "Claim level ";
    return (
      <div className="lb-action" role="status">
        {claimed ? (
          <span>
            <CheckCircle size={18} /> Claimed
          </span>
        ) : (
          <button data-cli="primary" type="button" onClick={claim} disabled={pending}>
            {pending ? "Claiming…" : label + level}
          </button>
        )}
        {!claimed && error && <small>{error}</small>}
      </div>
    );
  }

  return (
    <section
      aria-label="Level progress"
      className="pu-level"
      data-claimed={claimed}
    >
      <Levels data={data} action={action(true)} />
      <LevelBadge level={level} detailed />
      <div className="lb-progress">
        <strong>{xp.toLocaleString("en-US")} XP</strong>
        <progress
          aria-label={"Progress to level " + (level + 1)}
          value={progress}
          max={100}
        />
        <small>
          {100 - progress} XP to level {level + 1}
        </small>
      </div>
      {action()}
    </section>
  );
}
