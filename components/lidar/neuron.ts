// Neuron Learn Network — perspective projection of the input, five hidden
// layers and output. All geometry and signal timings are local to the scene.
const counts = [5, 6, 6, 6, 6, 4, 2];
const tau = Math.PI * 2;
const tones = ["#bcff68", "#69fff0", "#64dbff", "#e0ffff"];
type Pen = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
type Surface = HTMLCanvasElement | OffscreenCanvas;
type Point = { x: number; y: number; scale: number };

function pen(surface: Surface): Pen {
  const ctx = surface.getContext("2d");
  if (!ctx || !("arc" in ctx)) throw new Error("Canvas unavailable");
  return ctx;
}

function disc(ctx: Pen, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fillStyle = color;
  ctx.fill();
}

// Cache the machined rims, cross sections, dot samples and illuminated
// cores once per color. Only their transforms and intensity change per frame.
function puck(color: string, active: boolean) {
  const sprite =
    typeof OffscreenCanvas === "function"
      ? new OffscreenCanvas(160, 160)
      : document.createElement("canvas");
  sprite.width = sprite.height = 160;
  const ctx = pen(sprite);
  ctx.translate(80, 80);
  ctx.scale(2, 2);
  const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, 39);
  halo.addColorStop(0, color + (active ? "ad" : "45"));
  halo.addColorStop(0.45, color + (active ? "36" : "0e"));
  halo.addColorStop(1, color + "00");
  ctx.fillStyle = halo;
  ctx.fillRect(-40, -40, 80, 80);
  ctx.transform(0.81, -0.08, -0.04, 1, 0, 0);

  function rim(x: number, radius: number, stroke: string, width = 0.7) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(x, 0, radius, 0, tau);
    ctx.stroke();
  }

  for (let i = -6; i <= 0; i += 2) {
    disc(ctx, i, 0, 15, "#00171d");
    rim(i, 15, i === -6 ? color : color + "a8");
  }
  const face = ctx.createRadialGradient(-3, -4, 0, 0, 0, 15);
  face.addColorStop(0, active ? "#ffffff" : color);
  face.addColorStop(0.4, color + (active ? "df" : "5e"));
  face.addColorStop(0.72, "#051516");
  face.addColorStop(1, color + "77");
  ctx.fillStyle = face;
  ctx.fill();
  rim(0, 15, "#e5ffff", 1);
  rim(0, 12.7, color);
  ctx.setLineDash([1, 2]);
  rim(0, 18, color, 1);
  ctx.setLineDash([]);
  rim(0, 9, color + "a8");
  disc(ctx, 0, 0, active ? 6 : 4, color);
  disc(ctx, 0, 0, active ? 4 : 2.4, "#f7ffff");
  return sprite;
}

function project(t: number, phone: boolean) {
  const yaw = 0.18 + 0.17 * Math.sin(t * 0.29);
  const pitch = 0.13 + 0.08 * Math.cos(t * 0.37);
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw);
  const cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  return (x: number, y: number, z: number): Point => {
    const u = x * cy - z * sy;
    const depth = x * sy + z * cy;
    const v = y * cp - depth * sp;
    const scale = 1750 / (1750 - depth * cp - y * sp);
    return phone
      ? { x: 350 + v * 1.49 * scale, y: 377 - u * 0.64 * scale, scale }
      : { x: 600 + u * scale, y: 223 + v * scale, scale };
  };
}

function segment(ctx: Pen, a: Point, b: Point) {
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
}

// Point samples form a thin, slowly turning shell around each layer.
// Fixed phases avoid flickering or random changes between frames.
function samples(
  ctx: Pen,
  at: ReturnType<typeof project>,
  t: number,
  phone: boolean,
) {
  ctx.fillStyle = "#69fff0";
  for (let layer = 0; layer < counts.length; layer++) {
    const radius = counts[layer] * 33;
    const count = phone ? 100 : 230;
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996 + t * 0.09;
      const r = radius * (0.8 + 0.2 * Math.sin(i * 17 + layer));
      const p = at(
        (layer - 3) * 156 + 12 * Math.sin(i),
        Math.sin(a) * r,
        Math.cos(a) * r * 0.73,
      );
      ctx.globalAlpha = 0.13 + (0.37 * (i % 7)) / 7;
      const size = (i % 13 ? 1 : 2) * p.scale;
      ctx.fillRect(p.x, p.y, size, size);
    }
  }
  ctx.globalAlpha = 1;
}

export function networkRenderer(canvas: Surface) {
  const ctx = pen(canvas);
  const idle = tones.map((tone) => puck(tone, false));
  const lit = tones.map((tone) => puck(tone, true));
  return (t: number, phone: boolean) => {
    const w = phone ? 700 : 1200;
    const h = phone ? 790 : 516;
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const at = project(t, phone);
    const wave = t * 1.38 + 0.43;
    samples(ctx, at, t, phone);
    const layers = counts.map((count, layer) =>
      Array.from({ length: count }, (_, row) => {
        const phase = layer * 0.79 + row * 1.62;
        const z = 63 * Math.cos(phase + t * 0.34);
        const p = at(
          (layer - 3) * 156 + 8 * Math.sin(phase + t * 0.46),
          (row - (count - 1) / 2) * 63 + 5 * Math.cos(t * 0.55 + phase),
          z,
        );
        const tone = layer === 0 ? 0 : layer === 6 ? 3 : layer % 2 ? 1 : 2;
        return { ...p, tone, layer, row };
      }),
    );

    // Each pulse crosses one edge in exactly the time between activations.
    for (let layer = 0; layer < layers.length - 1; layer++) {
      const left = layers[layer],
        right = layers[layer + 1];
      ctx.beginPath();
      for (const a of left) for (const b of right) segment(ctx, a, b);
      ctx.strokeStyle = "#7adee848";
      ctx.lineWidth = phone ? 1.15 : 0.8;
      ctx.stroke();
      const phase = wave - layer;
      for (const a of left) {
        for (const b of right) {
          const route = (a.row * 3 + b.row * 7 + layer * 5) % 11;
          if (route > 5) continue;
          const progress = (phase + 12 - (route % 3) * 0.067) % 3;
          ctx.beginPath();
          segment(ctx, a, b);
          ctx.strokeStyle = route < 2 ? "#d1fbff95" : "#51d5ff69";
          ctx.lineWidth = phone ? 1.6 : 1;
          ctx.stroke();
          if (progress > 1) continue;
          const dx = b.x - a.x,
            dy = b.y - a.y;
          const x = a.x + dx * progress,
            y = a.y + dy * progress;
          const tail = Math.min(0.26, progress);
          const hue = route === 0 ? tones[0] : tones[1];
          for (let j = 0; j < 5; j++) {
            const d = (tail * j) / 5;
            ctx.beginPath();
            ctx.moveTo(x - d * dx, y - d * dy);
            ctx.lineTo(x - (d + tail / 5) * dx, y - (d + tail / 5) * dy);
            ctx.globalAlpha = 1 - j / 5;
            ctx.strokeStyle = hue;
            ctx.lineWidth = (phone ? 3 : 2.1) - j * 0.25;
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          disc(ctx, x, y, 4, hue + "52");
          disc(ctx, x, y, 1.9, "#edffff");
        }
      }
    }

    const order = layers.flat().sort((a, b) => a.scale - b.scale);
    for (const p of order) {
      const phase = (wave - p.layer + 12 - (p.row % 3) * 0.067) % 3;
      const energy = Math.exp(-18 * Math.min(phase, 3 - phase) ** 2);
      const radius =
        40 * p.scale * (1 + 0.11 * energy) * (p.layer === 6 ? 1.28 : 1);
      ctx.drawImage(
        idle[p.tone],
        p.x - radius,
        p.y - radius,
        2 * radius,
        2 * radius,
      );
      if (energy > 0.01) {
        ctx.globalAlpha = energy;
        ctx.drawImage(
          lit[p.tone],
          p.x - radius,
          p.y - radius,
          2 * radius,
          2 * radius,
        );
        ctx.globalAlpha = 1;
      }
    }
  };
}

export type Viewport = { width: number; height: number; phone: boolean };

// Both the worker and older browsers use the same clock. Stop scheduling
// frames entirely when hidden, offscreen or reduced motion is requested.
export function animateNetwork(canvas: Surface, ready: () => void) {
  const draw = networkRenderer(canvas);
  let view: Viewport | null = null;
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  let interval = 1000 / 60;

  const render = (now: number) => {
    if (!view) return;
    frame = requestAnimationFrame(render);
    if (last && now - last < interval - 1) return;
    const started = performance.now();
    if (last) elapsed += Math.min(80, now - last);
    draw(elapsed / 1000, view.phone);
    if (!last) ready();
    last = now;
    // Leave time for compositing when a software renderer is under load.
    const cost = performance.now() - started;
    if (cost > 14) interval = 1000 / 30;
    else if (cost < 8) interval = 1000 / 60;
  };

  return (size: Viewport | null) => {
    cancelAnimationFrame(frame);
    view = size;
    last = 0;
    if (!size) return;
    if (canvas.width !== size.width) canvas.width = size.width;
    if (canvas.height !== size.height) canvas.height = size.height;
    frame = requestAnimationFrame(render);
  };
}
