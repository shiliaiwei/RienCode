"use client";

import { useState } from "react";
import type { Part } from "@/lib/hardware";

// Preserve each tab's drawing when LiveRefresh updates the scores.
export default function RankingArtwork({
  initial,
  slot,
}: {
  initial: Part[];
  slot: number;
}) {
  const [order] = useState(initial);
  return (
    <img alt="" width={128} height={86} src={`/hardware/${order[slot]}-small.webp`} />
  );
}
