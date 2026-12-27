import { CheckCircle, Gift, LockSimple } from "@phosphor-icons/react/dist/ssr";
import { useId, type CSSProperties } from "react";
import { memberTier } from "@/lib/achievements";
import type { Collection, ProfileStats } from "@/lib/collection";
import { RewardArt } from "./RewardArt";
import "./profile-unlocks.css";

function BadgeArt({
  color,
  deep,
  kind = "shield",
  label,
  size = 92,
}: {
  color: string;
  deep: string;
  kind?: string;
  label: string;
  size?: number;
}) {
  const id = useId();
  return (
    <svg
      className="badge-art"
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".28" stopColor={color} />
          <stop offset=".62" stopColor={deep} />
          <stop offset="1" stopColor={color} />
        </linearGradient>
      </defs>
      <path d="M18 48 4 38l8 24 14 8Z M102 48l14-10-8 24-14 8Z" fill={deep} />
      <path d="M25 54 10 48l10 20 15 5Z M95 54l15-6-10 20-15 5Z" fill={color} />
      <path
        d="M60 8 96 24v34c0 25-15 42-36 54C39 100 24 83 24 58V24Z"
        fill={`url(#m${id})`}
        stroke="#fff"
        strokeOpacity=".65"
        strokeWidth="2"
      />
      <path
        d="M60 18 86 30v28c0 19-11 32-26 42C45 90 34 77 34 58V30Z"
        fill={deep}
      />
      <path
        d="M60 24 80 34v24c0 15-8 25-20 33C48 83 40 73 40 58V34Z"
        fill={color}
        opacity=".92"
      />
      {kind === "flame" ? (
        <path
          d="M60 34c8 13 17 18 17 30a17 17 0 1 1-34 0c0-8 5-12 8-19 2 5 5 7 8 8-2-7-1-13 1-19Z"
          fill="#fff"
        />
      ) : kind === "gem" ? (
        <path
          d="M42 45h36l-7 27-11 13-11-13Z M42 45l10 13 8-18 8 18 10-13M49 72l11-14 11 14"
          fill="#fff"
          stroke={deep}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      ) : kind === "crown" ? (
        <path
          d="m38 68 4-27 13 14 5-22 5 22 13-14 4 27Z M40 76h40v8H40Z"
          fill="#fff"
        />
      ) : kind === "star" ? (
        <path
          d="m60 32 8 18 20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2Z"
          fill="#fff"
        />
      ) : kind === "wing" ? (
        <path
          d="M35 66c14-2 21-12 25-27 4 15 11 25 25 27-10 4-18 3-25-3-7 6-15 7-25 3Z M48 78h24l-4 10H52Z"
          fill="#fff"
        />
      ) : (
        <path d="M45 72V45h30v27l-15-9Z" fill="#fff" />
      )}
      <path d="M38 98h44l-6 12H44Z" fill={deep} />
      <circle cx="60" cy="103" r="4" fill="#fff" />
    </svg>
  );
}

export function PersonalRecords({
  metrics,
}: {
  metrics: ProfileStats & { lessons: number };
}) {
  const records = [
    [
      "Highest Level",
      `V${memberTier(metrics.level).index + 1} · ${metrics.level}`,
      "#FF6B9D",
      "#8A2447",
      "crown",
    ],
    ["Day Streak", String(metrics.streak), "#FF7A45", "#8A2F12", "flame"],
    ["Most XP", metrics.xp.toLocaleString(), "#FFC800", "#8A6500", "gem"],
    ["Lessons Done", String(metrics.lessons), "#58CC02", "#2F6B08", "wing"],
  ] as const;
  return (
    <details className="pu-records">
      <summary>Personal records</summary>
      <div className="record-grid">
        {records.map(([name, value, color, deep, kind]) => (
          <article key={name} className="record-card">
            <BadgeArt
              color={color}
              deep={deep}
              kind={kind}
              label={name}
              size={96}
            />
            <strong>{value}</strong>
            <span>{name}</span>
          </article>
        ))}
      </div>
    </details>
  );
}

function TileLabel({ type, earned }: { type: string; earned: boolean }) {
  return (
    <>
      <small className="pu-kind">{type}</small>
      {earned ? (
        <CheckCircle size={19} weight="fill" aria-label="Unlocked" />
      ) : (
        <LockSimple size={17} weight="fill" aria-label="Locked" />
      )}
    </>
  );
}

function colors(color: string, deep: string) {
  return { "--metal": color, "--base": deep } as CSSProperties;
}

// This also renders directly on the server for visitors. Only the owner's
// view supplies an action for opening the glossary and saving artwork.
export default function CollectionItems({
  items,
  onSelect,
}: {
  items: Collection;
  onSelect?: (id: string) => void;
}) {
  return (
    <div className="pu-board">
      <div className="pu-grid">
        {items.vault.map((v) => (
          <article
            key={v.name}
            className="pu-tile pu-vault"
            data-earned={v.earned}
            style={colors(v.color, v.deep)}
          >
            <TileLabel type="Vault" earned={v.earned} />
            <div className="pu-illustration">
              <span className="pu-gift">
                {v.earned ? (
                  <Gift size={42} weight="fill" />
                ) : (
                  <LockSimple size={42} weight="fill" />
                )}
              </span>
            </div>
            <b>{v.name}</b>
            <small>{v.count.toLocaleString("en-US")} claimed</small>
          </article>
        ))}
        {items.rewards.map((r) => {
          const content = (
            <>
              <TileLabel type="Reward" earned={r.earned} />
              <span className="pu-illustration">
                <RewardArt id={r.id} />
              </span>
              <b>{r.name}</b>
              <small>
                {r.earned
                  ? "Unlocked"
                  : r.current + " / " + r.target + (r.id === "xp" ? " XP" : "")}
              </small>
              {!r.earned && (
                <progress
                  value={r.current}
                  max={r.target}
                  aria-label={r.name}
                />
              )}
            </>
          );
          return onSelect ? (
            <button
              data-cli="tile"
              key={r.id}
              type="button"
              className="pu-tile"
              data-earned={r.earned}
              onClick={() => onSelect(r.id)}
            >
              {content}
            </button>
          ) : (
            <article key={r.id} className="pu-tile" data-earned={r.earned}>
              {content}
            </article>
          );
        })}
        {items.tiers.map((tier) => (
          <article
            key={tier.v}
            className="pu-tile pu-tier"
            data-earned={tier.earned}
            style={colors(tier.color, tier.deep)}
          >
            <TileLabel type="Level" earned={tier.earned} />
            <div className="pu-illustration">
              <BadgeArt
                color={tier.color}
                deep={tier.deep}
                kind={
                  tier.min >= 7 ? "crown" : tier.min >= 3 ? "gem" : "shield"
                }
                label={tier.metal}
                size={112}
              />
            </div>
            <b>
              {tier.v} · {tier.name}
            </b>
            <small>
              {tier.metal} · Level {tier.min}+
            </small>
          </article>
        ))}
        {items.awards.map((award) => (
          <article
            key={award.id}
            className="pu-tile"
            data-earned={award.earned}
            style={colors(award.color, award.deep)}
          >
            <TileLabel type="Award" earned={award.earned} />
            <div className="pu-illustration">
              <BadgeArt
                color={award.color}
                deep={award.deep}
                kind={award.kind}
                label={award.name}
                size={104}
              />
            </div>
            <b>{award.name}</b>
            <small>{award.detail}</small>
            {!award.earned && (
              <>
                <small>
                  {award.current} / {award.target}
                </small>
                <progress
                  value={award.current}
                  max={award.target}
                  aria-label={award.name}
                />
              </>
            )}
          </article>
        ))}
        {items.badges.map((badge) => (
          <article
            key={badge.name}
            className="pu-tile"
            data-earned="true"
            style={colors("#FFD700", "#7A5B00")}
          >
            <TileLabel type="Badge" earned />
            <div className="pu-illustration">
              <BadgeArt
                color="#FFD700"
                deep="#7A5B00"
                kind="crown"
                label={badge.name}
                size={104}
              />
            </div>
            <b>{badge.name}</b>
            {badge.description && <small>{badge.description}</small>}
          </article>
        ))}
      </div>
    </div>
  );
}
