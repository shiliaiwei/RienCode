"use client";
import { useEffect, useRef } from "react";

// LiDAR programming aesthetic. Rasterize the survey once per size, then
// move the radar and terminal independently with compositor transforms.
function paint(canvas: HTMLCanvasElement, terminal: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const ratio = Math.min(devicePixelRatio, 2, 1600 / w);
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  ctx.scale(ratio, ratio);
  const tau = Math.PI * 2;
  let seed = 184;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function point(x: number, y: number, size: number, color: string) {
    ctx!.fillStyle = color;
    ctx!.fillRect(x - size / 2, y - size / 2, size, size);
  }
  function line(path: Path2D, color: string, width = 1) {
    ctx!.strokeStyle = color;
    ctx!.lineWidth = width;
    ctx!.stroke(path);
  }
  if (terminal) {
    ctx.translate(w / 2, h / 2);
    ctx.scale(w / 390, h / 390);
    // Three visible faces projected from a shared lattice.
    function project(x: number, y: number, z: number) {
      const k = 1 / (1 + (z * 0.74 - x * 0.38 - y * 0.14) / 1200);
      return [(x * 0.86 + z * 0.51) * k, (y * 0.94 - z * 0.28 + x * 0.17) * k];
    }
    function face(plane: "side" | "top" | "front") {
      function uv(u: number, v: number) {
        return project(
          plane === "side" ? 106 : u,
          plane === "top" ? -106 : v,
          plane === "side" ? u : plane === "top" ? v : -106,
        );
      }
      const frame = new Path2D();
      for (const [u, v] of [
        [-106, -106],
        [106, -106],
        [106, 106],
        [-106, 106],
      ]) {
        const [x, y] = uv(u, v);
        frame.lineTo(x, y);
      }
      frame.closePath();
      ctx!.fillStyle =
        plane === "top" ? "#093939" : plane === "side" ? "#041b22" : "#031518";
      ctx!.fill(frame);
      const grid = new Path2D();
      for (let i = -98; i <= 98; i += 14) {
        for (const flip of [true, false]) {
          const [x, y] = flip ? uv(i, -106) : uv(-106, i);
          const [a, b] = flip ? uv(i, 106) : uv(106, i);
          grid.moveTo(x, y);
          grid.lineTo(a, b);
        }
      }
      line(grid, "#64ffed36", 0.75);
      for (let u = -105; u <= 105; u += 3) {
        for (let v = -105; v <= 105; v += 3) {
          const [x, y] = uv(u, v);
          const edge = Math.max(Math.abs(u), Math.abs(v));
          const signal =
            plane === "front" &&
            ((u >= -62 &&
              u <= -15 &&
              Math.abs(Math.abs(v + 3) - (-u - 10)) < 11) ||
              (u >= 3 && u <= 65 && v > 30 && v < 50));
          const alpha = random();
          if (signal)
            point(x, y, alpha * 1.5 + 2.1, alpha > 0.4 ? "#ecfffc" : "#66ffea");
          else if (
            edge > 101 ||
            alpha > (plane === "top" ? 0.19 : plane === "side" ? 0.46 : 0.68)
          )
            point(
              x,
              y,
              alpha * 1.5 + 0.4,
              alpha > 0.95
                ? "#bcfffa"
                : edge > 95
                  ? "#41ffe7"
                  : plane === "top"
                    ? "#48e9d9a8"
                    : "#00cbd58c",
            );
        }
      }
      line(frame, "#d4ffff", 1.45);
    }
    face("top");
    face("side");
    face("front");
    return;
  }
  ctx.translate(w * 0.5, h * 0.58);
  const scale = Math.min(w / 680, h / 550);
  ctx.scale(scale, scale);
  const radius = 256;
  for (let i = 0; i < 1300; i++) {
    const x = (random() - 0.5) * 780,
      y = (random() - 0.5) * 550;
    point(x, y, random() * 1.7, random() > 0.95 ? "#d2fff8" : "#0ed7d67a");
  }
  // A tilted sweep plane with bearings, returns and elevation guides.
  for (const r of [87, 125, 165, 210, 245, 256, 275, 310]) {
    const circle = new Path2D();
    circle.ellipse(0, 62, r, r * 0.393, 0, 0, tau);
    line(
      circle,
      r === radius ? "#aaffef" : "#20ccb985",
      r === radius ? 1.35 : 0.8,
    );
  }
  const marks = new Path2D();
  for (let i = 0; i < 240; i++) {
    const a = (tau * i) / 240,
      x = Math.cos(a),
      y = Math.sin(a) * 0.393;
    const r = i % 10 ? 262 : 273;
    marks.moveTo(x * radius, y * radius + 62);
    marks.lineTo(x * r, y * r + 62);
    if (i % 10 === 0) {
      marks.moveTo(0, 62);
      marks.lineTo(x * 310, y * 310 + 62);
    }
  }
  line(marks, "#94fefc99", 0.75);
  for (const [x, y, dy] of [
    [-195, 86, 107],
    [209, 26, 134],
    [155, 136, 58],
    [-247, 8, 105],
    [265, 88, 74],
    [-123, 149, 30],
  ]) {
    const pin = new Path2D();
    pin.moveTo(x, y);
    pin.lineTo(x, y - dy);
    pin.moveTo(x + 7, y - dy);
    pin.arc(x, y - dy, 7, 0, tau);
    line(pin, "#cefffc95", 0.8);
    point(x, y - dy, 4.4, "#c0ff64");
  }
  // Obscure distant samples with each nearer ridge.
  for (let r = 0; r < 73; r++) {
    const t = r / 72;
    const contour = new Path2D();
    const samples = [];
    for (let x = -600; x <= 600; x += 4) {
      const u = (x * 0.011) / (1 + t * 0.55);
      const a =
        Math.sin(1.6 * u + 3 * t) +
        0.42 * Math.sin(3 * u - 7 * t) +
        0.19 * Math.cos(6 * u + t * 4);
      const lift = Math.min(1, Math.pow(x / 305, 2));
      const y =
        128 + t * 240 - lift * (107 + a * 55) + Math.cos(u * 2 + t * 6) * 14;
      contour.lineTo(x, y);
      samples.push([x, y]);
    }
    if (r % 5 === 0)
      line(contour, r % 15 === 0 ? "#b4fff9aa" : "#46f6e58f", 0.8);
    contour.lineTo(600, 460);
    contour.lineTo(-600, 460);
    ctx.fillStyle = "#010c10ca";
    ctx.fill(contour);
    for (const [x, y] of samples) {
      const p = random();
      point(
        x,
        y,
        1 + p * 1.7,
        p > 0.985 ? "#caff97" : p > 0.87 ? "#a3fff2" : "#0adfd1b3",
      );
    }
  }
}

export default function LoginTerrain() {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scene.current!;
    const [survey, terminal] = el.querySelectorAll("canvas");
    let bearing = -0.47;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new ResizeObserver(() => {
      paint(survey, false);
      paint(terminal, true);
    });
    observer.observe(el);
    function move(event: PointerEvent) {
      if (motion.matches) return;
      const box = el.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5,
        y = (event.clientY - box.top) / box.height - 0.5;
      terminal.style.transform =
        "translate(" + x * 22 + "px," + y * 18 + "px) rotate(" + x * 5 + "deg)";
      const delta = Math.atan2(y, x) - bearing;
      bearing += Math.atan2(Math.sin(delta), Math.cos(delta));
      el.style.setProperty("--bearing", bearing + "rad");
    }
    function reset() {
      terminal.style.transform = "";
    }
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointerleave", reset);
    motion.addEventListener("change", reset);
    return () => {
      observer.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", reset);
      motion.removeEventListener("change", reset);
    };
  }, []);
  return (
    <div className="login-art" ref={scene} aria-hidden>
      <canvas className="login-survey" />
      <div className="login-radar">
        <i />
      </div>
      <canvas className="login-terminal" />
    </div>
  );
}
