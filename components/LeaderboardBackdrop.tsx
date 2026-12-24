"use client";
import { useEffect, useRef } from "react";

// Preview background style only: black LiDAR horizon, contour rings and
// glints. Pointer parallax is transform-only and rAF-throttled for speed.
export default function LeaderboardBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--mx", String(event.clientX / innerWidth - 0.5));
        el.style.setProperty("--my", String(event.clientY / innerHeight - 0.5));
      });
    };
    addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move);
    };
  }, []);
  return <div className="stand-backdrop" ref={ref} aria-hidden="true"><i /><i /><i /></div>;
}
