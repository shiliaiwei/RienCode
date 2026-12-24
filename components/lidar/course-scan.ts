// A single, continuous elevation field for the course section. Draw only
// when its size changes. The signal overlay can move without resampling it.
export function drawCourseMap(canvas: HTMLCanvasElement) {
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx || !width || !height) return;
  const ratio = Math.min(
    window.devicePixelRatio,
    width < 700 ? 1 : 1.5,
    Math.sqrt(900_000 / (width * height)),
  );
  const w = Math.round(width * ratio),
    h = Math.round(height * ratio);
  if (canvas.width === w && canvas.height === h && canvas.dataset.drawn) return;
  canvas.width = w;
  canvas.height = h;
  ctx.scale(w / width, h / height);
  const { sin, cos } = Math;
  let seed = 19609;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const unit = Math.min(1.25, Math.max(0.58, width / 1300));

  // A warped valley floor and oblique ridgelines, projected from back to front.
  function sample(x: number, z: number) {
    const u = x / width,
      v = z / height;
    const a = x / (115 * unit),
      b = z / (82 * unit);
    const s =
      sin(a * 0.81 + b * 0.53) +
      0.37 * cos(1.8 * a - b * 0.8) +
      0.16 * sin(3.7 * a + 2.3 * b);
    const ridge = 0.5 + 0.5 * cos(1.72 * b + 0.69 * a + s * 0.76);
    const edges = Math.abs(u - 0.5) * 2;
    const lift = (0.39 + 0.83 * edges ** 2 + 0.22 * sin(v * 17 + u * 9)) * unit;
    return (
      lift *
      (62 +
        65 * ridge +
        31 * s +
        12 * sin(a * 2.7 + b * 2.1) +
        4 * sin(a * 6.6 - b * 5.2))
    );
  }

  // Occlude the far slope with each new row. Higher elevations are denser
  // and brighter, with a few suspended returns above the surface.
  const step = width < 700 ? 1.9 : 1;
  const dx = 3.5 * unit * step;
  const dy = 5.5 * unit * step;
  const cols = Math.ceil(width / dx) + 1;
  const row = new Float32Array(cols);
  let i = 0;
  for (let z = -40; z < height + 250 * unit; z += dy, i++) {
    const edge = new Path2D();
    for (let j = 0; j < cols; j++) {
      const x = j * dx;
      row[j] = sample(x, z);
      edge.lineTo(x, z - row[j]);
    }
    // Only the strip between this sweep and the previous one needs filling.
    // Keep the fill off the contour stroke to avoid vertical edge artifacts.
    ctx.strokeStyle = i % 6 === 0 ? "#4adacc70" : "#299b975c";
    ctx.lineWidth = i % 6 === 0 ? 0.9 : 0.6;
    const strip = new Path2D(edge);
    for (let j = cols - 1; j >= 0; j--)
      strip.lineTo(j * dx, z - row[j] + dy * 5);
    ctx.fillStyle = "#000506";
    ctx.fill(strip);
    ctx.stroke(edge);
    for (let j = 0; j < cols; j++) {
      const density = Math.max(0.03, row[j] / (161 * unit));
      ctx.fillStyle = random() > 0.95 ? "#cefff8" : "#43efdc";
      const count = Math.min(5, 5 * density);
      for (let k = 0; k < count; k++) {
        if (random() > density + 0.15) continue;
        const x = (j + random()) * dx;
        const y = z - row[j] - random() * dy - 22 * unit * random() ** 8;
        const size = 0.35 + random() ** 3 * 1.35;
        ctx.globalAlpha = Math.min(0.96, (0.14 + random() * 0.76) * density);
        ctx.fillRect(x, y, size, size);
      }
    }
    ctx.globalAlpha = 1;
  }
  // Fixed survey references share the map projection. No input hit areas.
  for (let y = 34; y < height; y += 84) {
    for (let x = (width / 2) % 84; x < width; x += 84) {
      ctx.fillStyle = "#bdfff969";
      ctx.fillRect(x - 3, y, 7, 1);
      ctx.fillRect(x, y - 3, 1, 7);
    }
  }
  for (let n = 0; n < (width * height) / 840; n++) {
    const x = random() * width,
      y = random() * height;
    const size = random() ** 6 * 1.6 + 0.5;
    ctx.fillStyle = random() < 0.05 ? "#c5ff6399" : "#83fff98c";
    ctx.fillRect(x, y, size, size);
  }
  canvas.dataset.drawn = "true";
}
