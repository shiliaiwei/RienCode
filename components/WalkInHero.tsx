"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import IsoScene from "./IsoScene";

const STOPS = [
  { id: "street", label: "Street", kh: "ចូលសាលាកូដ", title: "Walk into RienCode.", text: "Scroll. You walk in, room by room." },
  { id: "door", label: "Door", kh: "បើកទ្វារ ឃើញកូដដំបូង", title: "The door opens.", text: "Lesson, code and preview. One screen." },
  { id: "html", label: "HTML", kh: "បន្ទប់ HTML បង្កើតទំព័រ", title: "HTML room.", text: "Headings, text, links, images and forms." },
  { id: "css", label: "CSS", kh: "បន្ទប់ CSS តុបតែងទំព័រ", title: "CSS room.", text: "Color, layout, Flexbox, Grid and animation." },
  { id: "js", label: "JavaScript", kh: "បន្ទប់ JavaScript បង្កើតអន្តរកម្ម", title: "JavaScript room.", text: "Functions, DOM, events and real interaction." },
  { id: "reward", label: "Project", kh: "ធ្វើគម្រោង ទទួល XP", title: "Build. Earn XP.", text: "Finish a project. Level up. No login to start." },
] as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };

export default function WalkInHero() {
  const trackRef = useRef<HTMLElement>(null);
  const rafRef = useRef(0);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const [pos, setPos] = useState(0); // 0..5 continuous camera position
  const [walk, setWalk] = useState(false); // JS + motion OK

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    setWalk(true);

    const read = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      targetRef.current = total > 0 ? clamp(-rect.top / total) * (STOPS.length - 1) : 0;
    };
    const tick = () => {
      const diff = targetRef.current - currentRef.current;
      currentRef.current += diff * 0.14;
      if (Math.abs(diff) < 0.0004) currentRef.current = targetRef.current;
      setPos(currentRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    read();
    currentRef.current = targetRef.current;
    setPos(currentRef.current);
    rafRef.current = requestAnimationFrame(tick);
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  const active = Math.round(clamp(pos, 0, STOPS.length - 1));
  const doorOpen = smooth((pos - 0.3) / 0.7); // doors swing during stop 1 -> 2

  const sceneStyle = (i: number): React.CSSProperties => {
    if (!walk) return {};
    const d = i - pos; // >0 ahead, <0 passed
    const ad = Math.abs(d);
    const scale = d > 0 ? 1 - Math.min(ad, 1) * 0.16 : 1 + Math.min(ad, 1) * 0.55;
    const y = d > 0 ? Math.min(ad, 1) * 46 : -Math.min(ad, 1) * 30;
    const opacity = ad >= 1 ? 0 : 1 - smooth((ad - 0.55) / 0.45);
    return {
      transform: `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
      opacity: Number(opacity.toFixed(3)),
      visibility: opacity <= 0.001 ? "hidden" : "visible",
      zIndex: 10 - Math.round(ad * 2),
      pointerEvents: i === active ? "auto" : "none",
    };
  };

  const jumpTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    if (!walk) {
      document.getElementById(`walk-stop-${STOPS[i].id}`)?.scrollIntoView({ behavior: "auto", block: "start" });
      return;
    }
    const total = el.offsetHeight - window.innerHeight;
    const top = el.offsetTop + (total * i) / (STOPS.length - 1);
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section
      ref={trackRef}
      className={`walk${walk ? " walk-on" : " walk-static"}`}
      aria-label="Walk into RienCode code school"
      data-walk-pos={pos.toFixed(3)}
      data-walk-active={STOPS[active].id}
    >
      <div className="walk-stage">
        {/* corridor backdrop: solid walls, floor lines move with camera */}
        <div className="walk-corridor" aria-hidden="true">
          <div
            className="walk-floor"
            style={walk ? { transform: `translate3d(0, ${(pos % 1) * 26}px, 0)` } : undefined}
          />
          <div className="walk-wall walk-wall-l" />
          <div className="walk-wall walk-wall-r" />
        </div>

        {STOPS.map((s, i) => (
          <article
            key={s.id}
            id={`walk-stop-${s.id}`}
            className={`walk-scene walk-scene-${s.id}`}
            style={sceneStyle(i)}
            aria-hidden={walk && i !== active}
          >
            <div className="walk-visual">
              {s.id === "street" && (
                <div className="walk-facade" aria-hidden="true">
                  <div className="walk-sign"><img src="/logo-primary.png" alt="" /><span>RienCode</span></div>
                  <div className="walk-building">
                    <span className="walk-win">&lt;h1&gt;</span><span className="walk-win blue">.hero</span><span className="walk-win">xp += 10</span>
                    <span className="walk-win blue">&lt;p&gt;</span><span className="walk-entrance" /><span className="walk-win">grid</span>
                  </div>
                  <div className="walk-street"><i /><i /><i /><i /></div>
                </div>
              )}
              {s.id === "door" && (
                <div className="walk-doorway" aria-hidden="true">
                  <div className="walk-inside">
                    <code>&lt;h1&gt;Hello RienCode&lt;/h1&gt;</code>
                    <code>&lt;p&gt;I learn step by step.&lt;/p&gt;</code>
                    <strong>Hello RienCode</strong>
                    <span>I learn step by step.</span>
                  </div>
                  <div className="walk-door walk-door-l" style={walk ? { transform: `rotateY(${(-72 * doorOpen).toFixed(2)}deg)` } : undefined}><i /></div>
                  <div className="walk-door walk-door-r" style={walk ? { transform: `rotateY(${(72 * doorOpen).toFixed(2)}deg)` } : undefined}><i /></div>
                </div>
              )}
              {s.id === "html" && <IsoScene accent="#E11D48" kind="profile" />}
              {s.id === "css" && <IsoScene accent="#0B6DE0" kind="landing" />}
              {s.id === "js" && <IsoScene accent="#111827" kind="quiz" />}
              {s.id === "reward" && (
                <div className="walk-reward" aria-hidden="true">
                  <div className="walk-reward-board">
                    <div className="walk-reward-head"><span>Your week</span><b>Level 3</b></div>
                    <div className="week"><span className="done">M</span><span className="done">T</span><span className="done">W</span><span className="today">T</span><span>F</span><span>S</span><span>S</span></div>
                    <div className="board-row"><span>Project</span><b>Profile page</b></div>
                    <div className="board-row"><span>Reward</span><b>+80 XP</b></div>
                    <div className="progress-track big"><i /></div>
                  </div>
                </div>
              )}
            </div>

            <div className="walk-copy">
              <p className="walk-count">{String(i + 1).padStart(2, "0")} / 06</p>
              {(s.id === "html" || s.id === "css" || s.id === "js") && (
                <img
                  className="walk-lang-logo"
                  src={s.id === "html" ? "/logos/html5.svg" : s.id === "css" ? "/logos/css3.svg" : "/logos/javascript.svg"}
                  alt={s.id === "html" ? "HTML5 logo" : s.id === "css" ? "CSS3 logo" : "JavaScript logo"}
                />
              )}
              {i === 0 ? (
                <h1>Code.<br />See it <span className="red">live.</span><br />Level <span className="blue">up.</span></h1>
              ) : (
                <h2>{s.title}</h2>
              )}
              <p className="walk-kh" lang="km">{s.kh}</p>
              <p className="walk-text">{s.text}</p>
              {i === 0 && <p className="walk-hint">Scroll to walk in</p>}
              {i === STOPS.length - 1 && (
                <Link className="btn btn-red btn-lg walk-cta" href="/learn" tabIndex={walk && i !== active ? -1 : 0}>
                  Start Lesson 1
                </Link>
              )}
            </div>
          </article>
        ))}

        <nav className="walk-map" aria-label="Walk progress">
          <span className="walk-map-line" aria-hidden="true">
            <i style={{ transform: `scaleY(${walk ? clamp(pos / (STOPS.length - 1)) : 0})` }} />
          </span>
          {STOPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={`walk-dot${i === active ? " active" : ""}${i < active ? " done" : ""}`}
              aria-label={`Go to ${s.label}`}
              aria-current={i === active ? "step" : undefined}
              onClick={() => jumpTo(i)}
            >
              <span aria-hidden="true" />
              <em>{s.label}</em>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
