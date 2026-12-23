"use client";

import { useEffect, useId, useRef } from "react";
import type { Track } from "@/lib/path";

// Project two banks of chips, solder pads and traces onto a shallow board.
// Draw only on resize. Keep the centre clear for the processor and the title.
function board(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const d = Math.min(devicePixelRatio, 2);
  canvas.width = w * d;
  canvas.height = h * d;
  c.setTransform(d, 0, 0, d, w / 2, 0);
  let seed = 27;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const aqua = "#45e9e0",
    ice = "#cdffff";
  function line(
    x: number,
    y: number,
    u: number,
    v: number,
    color: string,
    alpha: number,
    dots = false,
  ) {
    c!.globalAlpha = alpha;
    c!.strokeStyle = color;
    c!.setLineDash(dots ? [1, 2.7] : []);
    c!.beginPath();
    c!.moveTo(x, y);
    c!.lineTo(u, v);
    c!.stroke();
  }
  for (const side of [-1, 1]) {
    c.save();
    const scale = Math.min(1, Math.max(0.55, w / 1150));
    c.scale(side * scale, scale);
    const reach = w / (2 * scale);
    c.lineWidth = 0.8;
    // Point samples on the board and a scatter of elevated contacts.
    for (let y = 0; y < 400; y += 6)
      for (let x = 0; x < reach; x += 10) {
        const dx = x + ((y / 3) % 10),
          dy = y + rand() * 1.2;
        c.fillStyle = rand() > 0.94 ? ice : aqua;
        c.globalAlpha = 0.07 + rand() * 0.28;
        c.fillRect(dx, dy, 1.1, 1.1);
        if (rand() < 0.052) {
          c.globalAlpha = 0.52;
          c.fillRect(dx, dy - rand() * 90, 1.6, 1.6);
        }
      }
    for (let n = 0; n < 50; n++) {
      const x = 75 + n * 5,
        y = 155 + n * 3.6,
        a = rand() * 0.46 + 0.14;
      const up = n % 3 === 0 ? -1 : 1;
      const u = x + 50 + rand() * 120,
        v = y + up * (u - x) * 0.5;
      const end = u + 20 + rand() * 360;
      const color = n % 13 === 1 ? "#bafa54" : n % 5 === 1 ? ice : aqua;
      line(x, y, u, v, color, a, n % 2 === 0);
      line(u, v, end, v, color, a, n % 2 === 0);
      line(end, v, end + 140, v - 70, color, a, true);
      c.fillStyle = color;
      c.globalAlpha = 0.78;
      c.beginPath();
      c.ellipse(end, v, 2.5, 1.4, 0, 0, Math.PI * 2);
      c.fill();
    }
    for (let y = 6; y < 365; y += 36) {
      for (let x = 185 + (y % 71); x < reach + 80; x += 76) {
        if (rand() > 0.7) continue;
        const r = 10 + rand() * 25,
          height = 6 + rand() * Math.min(82, x * 0.13);
        const strength = Math.min(0.95, 0.25 + rand() * 0.75);
        c.fillStyle = "#010b0f";
        c.globalAlpha = 0.97;
        c.beginPath();
        for (const [a, b] of [
          [-r, 0],
          [-r, -height],
          [0, -height - r / 2],
          [r, -height],
          [r, 0],
          [0, r / 2],
        ])
          c.lineTo(x + a, y + b);
        c.closePath();
        c.fill();
        for (const dir of [-1, 1]) {
          const edge = x + dir * r,
            top = y - height;
          for (let j = 0; j < height; j += 3)
            line(
              x,
              top + r / 2 + j,
              edge,
              top + j,
              aqua,
              strength * 0.58,
              true,
            );
          for (let j = 0; j < r; j += 3)
            line(
              x + dir * j,
              top + r / 2 - j / 2,
              x + dir * j,
              top - r / 2 + j / 2,
              aqua,
              strength * 0.64,
              true,
            );
          line(edge, top, x, top - r / 2, ice, strength);
          line(edge, top, x, top + r / 2, aqua, strength);
          line(edge, top, edge, y, ice, strength * 0.8, true);
          line(edge, y, x, y + r / 2, aqua, strength);
        }
      }
    }
    c.restore();
  }
}

export function Circuit() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const observer = new ResizeObserver(() => board(el));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <canvas className="chip-board" ref={ref} aria-hidden />;
}

// Exploded integrated circuit. The upper extrusion changes with the language.
const symbols = {
  html: "M-19 -30L-55 0L-19 30L-11 20L-35 0L-11 -20ZM19 -30L55 0L19 30L11 20L35 0L11 -20Z",
  css: "M-8 -38H-22Q-36 -38 -36 -25V-13Q-36 -6 -47 -6V6Q-36 6 -36 13V25Q-36 38 -22 38H-8V26H-17Q-23 26 -23 20V11Q-23 3 -31 0Q-23 -3 -23 -11V-20Q-23 -26 -17 -26H-8Z",
  javascript: "M-51 -27H-17L-3 0L-17 27H-51L-37 0ZM8 -14H49V-4H8ZM8 5H49V15H8Z",
  web: "M-24 -27L-56 0L-24 27L-16 17L-36 0L-16 -17ZM24 -27L56 0L24 27L16 17L36 0L16 -17ZM4 -35L-15 35H-3L16 -35Z",
};
export function Processor({
  language = "web",
}: {
  language?: Track["key"] | "web";
}) {
  const id = useId().replace(/:/g, "");
  const face = "M0 -48L92 0L0 48L-92 0Z";
  return (
    <svg
      className="processor"
      viewBox="-125 -100 250 205"
      fill="none"
      aria-hidden
    >
      <defs>
        <pattern
          id={id + "mesh"}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r=".82" fill="currentColor" />
        </pattern>
        <path id={id + "sig"} d={symbols[language]} />
      </defs>
      <g stroke="currentColor">
        {[0, 1, 2].map((i) => (
          <g
            key={i}
            transform={
              "translate(0 " + (47 - i * 17) + ") scale(" + (1 - i * 0.07) + ")"
            }
          >
            <path d="M-92 0V8L0 56L92 8V0" fill="#071b26" />
            <path d="M-92 4L0 52L92 4" strokeWidth="4" strokeDasharray="1 3" />
            <path d={face} fill="#041019" strokeWidth="1.4" />
            <path d={face} fill={"url(#" + id + "mesh)"} opacity=".66" />
            <path
              d={face}
              transform="scale(.86)"
              stroke="#d8ffff"
              strokeWidth=".75"
            />
          </g>
        ))}
        {[-1, 1].map((side) => (
          <g key={side} transform={"scale(" + side + " 1)"}>
            {Array.from({ length: 14 }, (_, i) => (
              <path
                key={i}
                d={"M" + (5 + i * 6) + " " + (68 - i * 3.13) + "v-55"}
                strokeDasharray="1 4"
                opacity=".75"
              />
            ))}
            <path d="M9 96l17 -9m9 -5 4 -2" stroke="#bcfd65" strokeWidth="3" />
          </g>
        ))}
      </g>
      <g className="chip-glyph">
        <g
          transform="translate(0 -29) skewY(-8) scale(1.32 1.21)"
          strokeLinejoin="round"
        >
          {(language === "css" ? [1, -1] : [1]).map((side) => (
            <g key={side} transform={"scale(" + side + " 1)"}>
              {Array.from({ length: 9 }, (_, i) => (
                <use
                  key={i}
                  href={"#" + id + "sig"}
                  x={(8 - i) * 0.72}
                  y={8 - i}
                  fill="#03151e"
                  stroke="currentColor"
                  strokeWidth=".8"
                />
              ))}
              <use
                href={"#" + id + "sig"}
                fill="currentColor"
                fillOpacity=".48"
                stroke="#ecffff"
                strokeWidth="1.5"
              />
              <use href={"#" + id + "sig"} fill={"url(#" + id + "mesh)"} />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
