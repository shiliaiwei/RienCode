"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function FloatingHeader({ children }: { children: ReactNode }) {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const update = () => setCompact(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header className="rc-home-head" data-compact={compact}>
      {children}
    </header>
  );
}

export function MatrixArt({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!active || !ctx) return;
    const { width, height } = ctx.canvas;
    const tone = getComputedStyle(ctx.canvas).getPropertyValue("--tone").trim();
    const columns = Array.from({ length: 36 }, () => Math.random() * 26);
    ctx.font = "15px monospace";
    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      columns.forEach((head, x) => {
        for (let j = 0; j < 14; j++) {
          ctx.globalAlpha = (1 - j / 14) * 0.9;
          ctx.fillStyle = j === 0 ? "#e4ffff" : x % 3 === 0 ? tone : "#00d5c8";
          ctx.fillText(
            String(Math.floor(Math.random() * 10)),
            x * 20 + 5,
            ((Math.floor(head) - j + 26) % 26) * 20,
          );
        }
        columns[x] = (head + 0.6 + (x % 4) * 0.2) % 26;
      });
    }
    draw();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(draw, 110);
    return () => window.clearInterval(timer);
  }, [active]);
  return (
    <span
      className="trail-art"
      onPointerEnter={(e) => setActive(e.pointerType !== "touch")}
      onPointerLeave={() => setActive(false)}
    >
      {active && <canvas aria-hidden ref={canvas} width={720} height={352} />}
      {children}
    </span>
  );
}
