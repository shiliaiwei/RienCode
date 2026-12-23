"use client";
import type { PointerEvent } from "react";

/** Decorative art responds to a mouse without trapping touch scroll or focus. */
export default function ProgrammingArt({ mode }: { mode: "home" | "courses" }) {
  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--art-x", ((event.clientX - bounds.left) / bounds.width - .5) * 12 + "px");
    event.currentTarget.style.setProperty("--art-y", ((event.clientY - bounds.top) / bounds.height - .5) * 8 + "px");
  }
  function reset(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty("--art-x");
    event.currentTarget.style.removeProperty("--art-y");
  }
  return (
    <div className="rc-program-art" data-art={mode} aria-hidden="true" onPointerMove={move} onPointerLeave={reset}>
      <img src={"/lidar-programming-" + mode + ".webp"} width={1600} height={896} alt="" draggable={false} decoding="async" loading={mode === "home" ? "lazy" : "eager"} />
    </div>
  );
}
