// LiDAR programming aesthetic. Sample real vector logos as layered, beveled
// scan lattices. Optional offline tools, never downloaded by visitors:
// npm i --no-save --package-lock=false @napi-rs/canvas @iconify-json/devicon@1.2.95
import { createRequire } from "node:module";
import { writeFile, readFile } from "node:fs/promises";
const require = createRequire(import.meta.url);
const { createCanvas, loadImage } = require("@napi-rs/canvas");
const icons = require("@iconify-json/devicon/icons.json");
const dir = new URL("../public/", import.meta.url);
const deviconMarks = ["c", "cplusplus", "python", "react", "rust", "php"];
for (const key of ["html5", "css3", "javascript", ...deviconMarks]) {
  const asset = deviconMarks.includes(key)
    ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">' +
      icons.icons[key].body +
      "</svg>"
    : await readFile(new URL("logos/" + key + ".svg", dir), "utf8");
  const img = await loadImage(
    Buffer.from(asset.replace("<svg ", '<svg width="480" height="480" ')),
  );
  const face = createCanvas(480, 480).getContext("2d");
  const shield = key === "html5" || key === "css3";
  if (shield) {
    face.fillStyle = "white";
    face.beginPath();
    for (const [x, y] of [
      [1.5, 0],
      [22.5, 0],
      [20.59, 21.56],
      [11.98, 24],
      [3.41, 21.56],
    ])
      face.lineTo(x * 20, y * 20);
    face.fill();
  }
  face.drawImage(img, 0, 0, 480, 480);
  const pixels = face.getImageData(0, 0, 480, 480).data;
  function sample(x, y) {
    if (x < 0 || x >= 480 || y < 0 || y >= 480) return "";
    const i = (Math.floor(y) * 480 + Math.floor(x)) * 4;
    const [r, g, b, a] = pixels.subarray(i, i + 4);
    if (a < 140) return "";
    if (key === "react") return "#61dafb";
    if (key === "rust") return "#f3ffff";
    if (key === "php") {
      if (b < 90) return "#04090b";
      return r > 200 ? "#f3ffff" : "#989aff";
    }
    if (r > 216 && g > 215 && b > 212) return "#f3ffff";
    if (key === "javascript") return r < 90 ? "#04090b" : "#ffe229";
    if (shield) {
      const lit =
        x >= 240 && x < 405 - y * 0.088 && y > 44 && y < 430 - (x - 240) * 0.28;
      if (key === "html5") return lit ? "#ff8850" : "#f7501e";
      return lit ? "#37cdff" : "#188dff";
    }
    if (key === "python") return r > 160 ? "#ffcf35" : "#399fff";
    return b > 205 ? "#91dcff" : g > 75 ? "#2e9fff" : "#1965ec";
  }
  const out = createCanvas(448, 448),
    g = out.getContext("2d");
  function project(x, y, z) {
    const X = (x - 240) * 0.78,
      Y = (y - 240) * 0.78;
    const angle = shield
      ? key === "html5"
        ? 0.42
        : -0.42
      : ["python", "php", "react", "rust"].includes(key)
        ? 0.18
        : 0.32;
    const p = X * Math.cos(angle) + z * Math.sin(angle),
      d = -X * Math.sin(angle) + z * Math.cos(angle);
    const s = 1100 / (1100 - d);
    return [
      (key === "css3" ? 214 : 230) + p * s,
      222 + (Y * 0.993 - d * 0.12) * s,
    ];
  }
  let seed = 19;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const step = 6;
  for (let z = shield ? -60 : -42; z <= 0; z += 6) {
    for (let y = 2; y < 480; y += step)
      for (let x = 2; x < 480; x += step) {
        const color = sample(x, y);
        if (!color) continue;
        const border = [
          sample(x - step, y),
          sample(x + step, y),
          sample(x, y - step),
          sample(x, y + step),
        ];
        const edge = border.some((b) => b !== color);
        const [u, v] = project(x, y, z);
        g.fillStyle = color;
        if (!z) {
          g.globalAlpha =
            color === "#04090b"
              ? 1
              : color === "#f3ffff"
                ? 0.72
                : shield
                  ? 0.16
                  : 0.32;
          g.fillRect(u - 2.5, v - 2.5, 5.4, 5.4);
        }
        if (z && !border.includes("")) continue;
        if (color === "#04090b") continue;
        g.strokeStyle = shield && edge && !z ? "#fffedd" : color;
        g.lineWidth = edge ? 1.8 : 1.2;
        g.globalAlpha = z ? (shield ? 0.32 : 0.48) : 0.68;
        g.beginPath();
        if (z) {
          g.moveTo(u, v);
          g.lineTo(...project(x, y, z + 6));
        }
        if (border[1] === color) {
          g.moveTo(u, v);
          g.lineTo(...project(x + step, y, z));
        }
        if (border[3] === color) {
          g.moveTo(u, v);
          g.lineTo(...project(x, y + step, z));
        }
        g.stroke();
        const size = edge ? 4.4 : 1.7 + random() * 1.9;
        g.globalAlpha = z ? 0.68 : 0.97;
        if (random() < 0.055) g.fillStyle = "#ebffff";
        g.fillRect(u - size / 2, v - size / 2, size, size);
      }
  }
  g.globalAlpha = 1;
  await writeFile(
    new URL("course-map/" + key + ".webp", dir),
    out.toBuffer("image/webp", 91),
  );
}
