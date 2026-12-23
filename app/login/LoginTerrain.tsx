"use client";
import { useEffect, useRef } from "react";
import { Circuit } from "@/components/lidar/Circuit";

// LiDAR programming aesthetic. A perspective height field with contours,
// point samples and a scan front. Only redraw while interacting or resizing.
export default function LoginTerrain() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current,
      ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0,
      h = 0,
      frame = 0,
      px = 0,
      py = 0,
      scan = -Infinity;
    function render(now: number) {
      frame = 0;
      if (!el || !ctx) return;
      ctx.clearRect(0, 0, w, h);
      const radius = (now - scan) * 0.78;
      const scanning = !motion.matches && radius < Math.hypot(w, h);
      const mid = w / 2,
        lift = Math.min(600, h * 0.6);
      for (let row = 0; row < 105; row++) {
        const t = row / 104,
          depth = t * t;
        const step = 3 + depth * 5;
        const y0 = h * (0.49 + 0.65 * depth);
        const path = new Path2D(),
          dots = new Path2D(),
          signals = new Path2D(),
          pulse = new Path2D();
        path.moveTo(-10, h * 1.4);
        for (let x = -step; x < w + 2 * step; x += step) {
          const u = ((x - mid) / w) * (3.4 - 1.35 * t);
          const a = u * 4 + t * 5;
          const ridge =
            0.57 +
            0.17 * Math.sin(a) +
            0.11 * Math.sin(u * 7.4 - t * 9) +
            0.06 * Math.sin(a * 3);
          const scale = Math.min(1, Math.abs(u) * 1.32);
          const height = lift * ridge * scale * Math.sin(1.38 + t * 1.79);
          let y = y0 - height + 18 * Math.sin(a * 2 + t * 7);
          const distance = Math.hypot(x - px, y - py);
          if (!motion.matches)
            y -= 16 * Math.exp((-distance * distance) / 18000);
          path.lineTo(x, y);
          const hit = scanning && Math.abs(distance - radius) < 12;
          const size = hit ? 2.4 : 1 + t * 0.6;
          const special = (row * 17 + Math.round(x / step) * 31) % 163 === 0;
          (hit ? pulse : special ? signals : dots).rect(
            x,
            y,
            special ? 2.6 : size,
            special ? 2.6 : size,
          );
        }
        path.lineTo(w + 12, h * 1.4);
        ctx.fillStyle = "#02090c";
        ctx.fill(path);
        ctx.lineWidth = 0.7;
        ctx.strokeStyle = row % 9 === 0 ? "#caffff85" : "#29c6c44d";
        ctx.stroke(path);
        ctx.fillStyle = row % 9 === 0 ? "#d9ffff" : "#38dcd9ad";
        ctx.fill(dots);
        ctx.fillStyle = "#c5ff71";
        ctx.fill(signals);
        ctx.fillStyle = "#e4ffff";
        ctx.fill(pulse);
      }
      if (scanning) request();
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    function resize() {
      if (!el || !ctx) return;
      w = el.clientWidth;
      h = el.clientHeight;
      const d = Math.min(window.devicePixelRatio, 2);
      el.width = w * d;
      el.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      request();
    }
    function move(e: PointerEvent) {
      if (motion.matches || !el) return;
      const rect = el.getBoundingClientRect();
      px = e.clientX - rect.left;
      py = e.clientY - rect.top;
      if (e.type === "pointerdown") scan = performance.now();
      request();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    motion.addEventListener("change", request);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener("change", request);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
    };
  }, []);
  return (
    <div aria-hidden className="login-art">
      <Circuit />
      <canvas ref={canvas} />
    </div>
  );
}
