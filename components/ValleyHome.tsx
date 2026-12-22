"use client";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { startTerrain } from "./lidar/terrain";

export function Terrain() {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    if (!host.current || !canvas.current) return;
    const stop = startTerrain(canvas.current, host.current);
    if (!stop) setFallback(true);
    return stop || undefined;
  }, []);
  return <div className="rc-terrain" ref={host} tabIndex={fallback ? -1 : 0}
    role="group" aria-label="Interactive LiDAR terrain. Drag to rotate, use arrow keys to look around, or tap to send a scan pulse.">
    <img className="rc-terrain-fallback" src="/lidar-terrain.webp" alt="" draggable={false} />
    {!fallback && <canvas className="rc-terrain-canvas" ref={canvas} aria-hidden="true" />}
  </div>;
}

export default function ValleyHome({ children }: { children: ReactNode }) {
  return <div className="rc-home" id="top">
    <main>
      <section className="rc-hero" aria-labelledby="rc-title">
        <div className="rc-hero-copy">
          <h1 id="rc-title">Learn to code<br />with <span>RienCode</span></h1>
        </div>
        <Terrain />
      </section>

      {children}
    </main>
    <footer className="rc-footer"><a href="#top" className="rc-footer-name">RienCode</a><span>© RienCode {new Date().getFullYear()}</span></footer>
  </div>;
}
