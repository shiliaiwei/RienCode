"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// The LiDAR scene is heavy procedural geometry. The poster image is the
// LCP; WebGL starts on first hover, tap or focus, never during page load.

export function Terrain() {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      void import("./lidar/terrain").then(({ startTerrain }) => {
        if (cancelled || !host.current || !canvas.current) return;
        const scene = startTerrain(canvas.current, host.current);
        if (!scene) setFallback(true);
        stop = scene || undefined;
      });
    };
    const el = host.current;
    el?.addEventListener("pointerenter", start, { once: true });
    el?.addEventListener("pointerdown", start, { once: true });
    el?.addEventListener("focus", start, { once: true });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);
  return <div className="rc-terrain" ref={host} tabIndex={fallback ? -1 : 0}
    role="group" aria-label="Interactive LiDAR terrain. Use arrow keys to look around, or press Enter to send a scan pulse.">
    <Image className="rc-terrain-fallback" src="/lidar-terrain.webp" alt="" width={1440} height={658} sizes="100vw" draggable={false} />
    {!fallback && <canvas className="rc-terrain-canvas" ref={canvas} aria-hidden="true" />}
  </div>;
}

export function StudioHero() {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const started = useRef(false);
  const stopRef = useRef<(() => void) | undefined>(undefined);
  useEffect(() => {
    let cancelled = false;
    const el = canvas.current;
    const lost = () => setReady(false);
    el?.addEventListener("webglcontextlost", lost);
    const start = () => {
      if (started.current) return;
      started.current = true;
      void Promise.all([import("./lidar/terrain"), import("./lidar/studio")]).then(
        ([{ startTerrain }, { buildStudio }]) => {
          if (cancelled || !canvas.current || !host.current) return;
          const width = host.current.clientWidth;
          const density = width < 700 ? 0.32 : width < 1200 ? 0.6 : 1;
          const stop = startTerrain(canvas.current, host.current, () =>
            buildStudio(density),
          );
          if (stop) setReady(true);
          stopRef.current = stop || undefined;
        },
      );
    };
    host.current?.addEventListener("pointerenter", start, { once: true });
    host.current?.addEventListener("pointerdown", start, { once: true });
    host.current?.addEventListener("focus", start, { once: true });
    host.current?.addEventListener("keydown", start, { once: true });
    return () => {
      cancelled = true;
      el?.removeEventListener("webglcontextlost", lost);
      stopRef.current?.();
    };
  }, []);
  return <figure className="rc-view">
    <div className="rc-hand-scene" data-ready={ready} ref={host} tabIndex={ready ? 0 : -1} role="group"
      aria-label="Hands typing on a laptop above a mountain valley. Use arrow keys to rotate. Press Enter to scan.">
      <Image src="/lidar-hands.webp" alt="Two wireframe hands on a laptop surrounded by a cyan point cloud forest and holographic programming panels." width={1600} height={896} sizes="100vw" priority fetchPriority="high" draggable={false}/>
      <canvas ref={canvas} aria-hidden="true"/>
    </div>
  </figure>;
}

export function Contours(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const el=ref.current;
    if(!el)return;
    let stop:(()=>void)|undefined;
    let cancelled=false;
    const io=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      io.disconnect();
      void import("./lidar/orbits").then(({drawContours})=>{
        if(!cancelled)stop=drawContours(el);
      });
    },{rootMargin:"200px"});
    io.observe(el);
    return ()=>{cancelled=true;io.disconnect();stop?.();};
  },[]);
  return <canvas aria-hidden="true" ref={ref} className="rc-contours"/>;
}
