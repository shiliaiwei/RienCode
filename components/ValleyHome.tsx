"use client";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { drawContours } from "./lidar/orbits";
import HomeLab from "./HomeLab";
import { buildStudio } from "./lidar/studio";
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

function StudioHero() {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!canvas.current || !host.current) return;
    const el=canvas.current;
    const stop = startTerrain(el,host.current,buildStudio);
    if (stop) setReady(true);
    const lost=()=>setReady(false);
    el.addEventListener("webglcontextlost",lost);
    return ()=>{el.removeEventListener("webglcontextlost",lost);stop?.();};
  }, []);
  return <figure className="rc-view">
    <div className="rc-hand-scene" data-ready={ready} ref={host} tabIndex={ready ? 0 : -1} role="group"
      aria-label="Hands typing on a laptop above a mountain valley. Drag or use arrow keys to rotate. Tap or press Enter to scan.">
      <img src="/lidar-hands.webp" alt="Two wireframe hands on a laptop surrounded by a cyan point cloud of a forest, pipeline and towers." draggable={false} fetchPriority="high"/>
      <canvas ref={canvas} aria-hidden="true"/>
    </div>
    {ready&&<figcaption>Drag to rotate <span/> Tap to scan</figcaption>}
  </figure>;
}

function Contours(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{if(ref.current)return drawContours(ref.current);},[]);
  return <canvas aria-hidden="true" ref={ref} className="rc-contours"/>;
}
function Brand(){
  return <a className="rc-brand" href="#top" aria-label="RienCode home"><img src="/logo-primary.png" alt=""/>RienCode</a>;
}
export default function ValleyHome({children,signedIn}:{children:ReactNode;signedIn:boolean}){
  return <div className="rc-home" id="top">
    <header className="rc-width rc-home-head">
      <Brand/>
      <nav aria-label="Main"><a href="#courses">Courses</a><a href="#playground">Playground</a><a href="/leaderboard">Leaderboard</a></nav>
      <a className="rc-account-link" href={signedIn?"/dashboard":"/login"}>{signedIn?"Dashboard":"Sign in"}</a>
    </header>
    <main>
      <section className="rc-intro" aria-labelledby="rc-title">
        <div className="rc-headline">
          <h1 id="rc-title">Learn to <span>code.</span></h1>
          <p>Build for the web with HTML, CSS and JavaScript.</p>
        </div>
        <StudioHero/>
      </section>
      {children}
      <HomeLab/>
    </main>
    <footer className="rc-end">
      <Contours/>
      <div className="rc-width">
        <Brand/>
        <nav aria-label="Footer"><a href="/courses">All courses</a><a href="#playground">Playground</a><a href="/leaderboard">Leaderboard</a></nav>
        <a className="rc-return" href="#top">Back to top</a>
      </div>
      <p className="rc-width">© {new Date().getFullYear()} RienCode</p>
    </footer>
  </div>;
}
