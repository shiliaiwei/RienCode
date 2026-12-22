"use client";
import { levelTier } from "@/lib/league";

export default function LevelPin({ level = 1, size = "md" }: { level?: number; size?: "sm" | "md" | "lg" }) {
  const t = levelTier(level);
  return (
    <span className={`level-pin level-pin-${size}`} style={{ "--pin": t.color } as React.CSSProperties} title={t.name} aria-label={t.name}>
      <strong>{t.name}</strong>
    </span>
  );
}
