"use client";
import { Crown, Medal, Rocket, ShieldCheck, Sparkle, Trophy } from "@phosphor-icons/react";
import { levelTier } from "@/lib/league";

const icons = [Sparkle, Rocket, ShieldCheck, Medal, Trophy, Crown];

export default function LevelPin({ level = 1, size = "md" }: { level?: number; size?: "sm" | "md" | "lg" }) {
  const t = levelTier(level);
  const Icon = icons[t.index];
  return (
    <span
      className={`level-pin level-pin-${size}`}
      style={{ "--pin": t.color } as React.CSSProperties}
      title={t.name}
      aria-label={t.name}
    >
      <span className="level-pin-icon"><Icon size={size === "lg" ? 18 : size === "sm" ? 12 : 14} weight="fill" /></span>
      <strong>{t.name}</strong>
    </span>
  );
}
