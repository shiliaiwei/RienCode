import { useId, type CSSProperties } from "react";
import { badgeBand } from "@/lib/level-badges";
import "./level-badge.css";

type BadgeProps = {
  level: number;
  detailed?: boolean;
};

// The metal rim gains fins, circuit traces and a crown as the learner
// advances. Keep the same silhouette in the small identity mark.
export default function LevelBadge({ level, detailed = false }: BadgeProps) {
  const id = useId();
  const { min, color, base } = badgeBand(level);
  const metal = min >= 70 ? "#ffd277" : color;
  const edge = min >= 70 ? "#a25218" : base;
  const rim = "url(#rim" + id + ")";
  const face = "url(#face" + id + ")";
  const dark = "#041219";
  return (
    <span
      className={detailed ? "lb-crest" : "lb-pin"}
      style={{ "--lb-color": color, "--lb-base": base } as CSSProperties}
      role="img"
      aria-label={"Level " + level}
    >
      <svg viewBox="0 0 160 124" aria-hidden="true">
        <defs>
          <linearGradient id={"rim" + id} x1="0" x2=".72" y1="0" y2="1">
            <stop stopColor="#fff" />
            <stop offset=".22" stopColor={metal} />
            <stop offset=".42" stopColor="#fff9e8" />
            <stop offset=".58" stopColor={edge} />
            <stop offset=".85" stopColor={metal} />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          <linearGradient id={"face" + id} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor={color} />
            <stop offset=".48" stopColor={base} />
            <stop offset="1" stopColor={dark} />
          </linearGradient>
        </defs>
        {detailed && (
          <g fill="none" stroke="#71fff1">
            <ellipse
              cx="80"
              cy="63"
              rx="72"
              ry="34"
              strokeOpacity=".45"
              strokeDasharray="1 3"
            />
            <circle cx="80" cy="61" r="55" strokeDasharray="1 5" />
            <circle cx="80" cy="61" r="49" strokeOpacity=".23" />
            <path
              d="M8 79h15l23-23m68 0 23 23h15M15 90h14l19-19m64 0 19 19h14"
              strokeOpacity=".64"
            />
            <path d="M7 79h2m5 11h2m128 0h2m5-11h2" strokeWidth="3" />
          </g>
        )}
        {[false, true].map((mirror) => (
          <g
            key={String(mirror)}
            transform={mirror ? "translate(160 0) scale(-1 1)" : undefined}
          >
            {min >= 10 && (
              <>
                <path d="M52 52 16 35l7 25 31 14Z" fill={rim} />
                <path d="M20 42 43 65l-17-7Z" fill={edge} />
                <path d="m24 65 30 12 4 12-23-10Z" fill={rim} />
              </>
            )}
            {min >= 30 && (
              <>
                <path d="m51 57-5-20L7 17l11 21Z" fill={rim} />
                <path d="m10 21 27 24-18-9Z" fill={edge} />
                <path d="m35 84 25 10 4 9-15-5Z" fill={metal} />
              </>
            )}
            {min >= 50 && (
              <>
                <path d="m41 36-7-22-6 8-11-12 5 16Z" fill={rim} />
                <path d="M37 82Q14 78 8 55q1 37 42 42Z" fill={rim} />
              </>
            )}
            {min >= 70 && (
              <path d="m20 96 10 1 11 10 19 3-8-8-15-3-15-14Z" fill={rim} />
            )}
          </g>
        ))}
        <path
          d="M80 11 120 30v30q0 33-40 54-40-21-40-54V30Z"
          fill={dark}
          stroke={rim}
          strokeWidth="3"
        />
        <path d="M80 15 116 33v27q0 29-36 49-36-20-36-49V33Z" fill={rim} />
        <path
          d="M80 23 109 37v22q0 25-29 42-29-17-29-42V37Z"
          fill={face}
          stroke={dark}
          strokeWidth="2"
        />
        <path d="M51 38 80 24l29 14-29 9Z" fill="#fff" opacity=".16" />
        <path
          d="M80 28 104 40v19q0 21-24 36-24-15-24-36V40Z"
          fill="none"
          stroke={color}
          strokeWidth="1.4"
        />
        {detailed ? (
          <>
            <path
              d="m73 43-5-4m19 4 5-4M80 37v-6"
              stroke="#dbffff"
              strokeWidth="2"
            />
            <path
              d="m64 81 16 8 16-8"
              stroke={metal}
              strokeWidth="2"
              fill="none"
            />
            <path d="m80 77 4 5-4 4-4-4Z" fill="#d9ffff" />
          </>
        ) : (
          <path
            d="m70 51-10 10 10 9m20-19 10 10-10 9m-6-26-8 33"
            stroke="white"
            strokeWidth="5.5"
            strokeLinejoin="round"
            fill="none"
          />
        )}
        {min >= 80 && (
          <path
            d="m56 10 14 7L80 1l10 16 14-7-6 20-18-7-18 7Z"
            fill={rim}
            stroke={edge}
          />
        )}
        {min >= 90 && (
          <path d="m49 96 21 6 10-6 10 6 21-6-8 13-23 10-23-10Z" fill={rim} />
        )}
        {min >= 100 && (
          <path
            d="m80 3 7 13-7 8-7-8Zm0 96 8 7-8 11-8-11Z"
            fill={face}
            stroke="#fff"
          />
        )}
      </svg>
      <span
        className="lb-number"
        style={
          detailed && level >= 100
            ? { fontSize: 46 / String(level).length + "cqw" }
            : undefined
        }
      >
        {level}
      </span>
    </span>
  );
}
