"use client";
import { useState } from "react";
import type { Unlock } from "@/lib/unlocks";

// Each cell in the shared 4 × 4 image has one collectible on black.
const sheet = "/rewards.webp";
const sprites: Record<string, [number, string]> = {
  first: [0, "Rocket"],
  five: [1, "Crystal star"],
  xp: [2, "Power cell"],
  trio: [3, "Orbital sphere"],
  twenty: [4, "Archery target"],
  half: [5, "Mountain summit"],
  "html-ten": [6, "Glass pyramid"],
  "html-all": [7, "Silver spires"],
  "css-ten": [8, "Cut diamond"],
  "css-all": [9, "Silver trophy"],
  "javascript-ten": [10, "Lightning bolt"],
  "javascript-all": [11, "Interlocking cube"],
  all: [12, "Crown"],
  compass: [13, "Compass"],
  hourglass: [14, "Hourglass"],
  flame: [15, "Plasma flame"],
};

export function RewardArt({ id }: { id: string }) {
  const [n, label] = sprites[id];
  return (
    <span
      role="img"
      aria-label={label}
      className="pu-art"
      style={{
        backgroundImage: 'url("' + sheet + '")',
        backgroundPosition:
          ((n % 4) * 100) / 3 + "% " + (Math.floor(n / 4) * 100) / 3 + "%",
      }}
    />
  );
}

export function SaveArtwork({ item }: { item: Unlock }) {
  const [failed, setFailed] = useState(false);
  async function save() {
    setFailed(false);
    try {
      const img = new Image();
      img.src = sheet;
      await img.decode();
      const n = sprites[item.id][0];
      const size = img.naturalWidth / 4;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = Math.floor(size);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw Error();
      ctx.drawImage(
        img,
        (n % 4) * size,
        Math.floor(n / 4) * size,
        size,
        size,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      const link = document.createElement("a");
      link.download =
        "riencode-" + item.name.toLowerCase().replaceAll(" ", "-") + ".png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      setFailed(true);
    }
  }
  if (!item.earned) return null;
  return (
    <>
      <button data-cli="primary" className="pu-cta" type="button" onClick={save}>
        Download PNG
      </button>
      {failed && <p role="alert">Image unavailable. Try again.</p>}
    </>
  );
}
