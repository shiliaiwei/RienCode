"use client";

import { useEffect, useRef, useState } from "react";

/* Site 03/20 — Scroll Shaders.
   Entirely new homepage. No reuse of FWA dark showcase or Awwwards gallery.
   Fresh canvas shader art only — no reused isometric / project images.
   English only. One font: Funnel Display, including signs.
   Red rare: tiny i-dot + one tiny full stop. No CTA, no buttons, no lesson choice. */

const scenes = [
  {
    sign: "< >",
    kicker: "01 — Open",
    title: ["the signs", "are alive"],
    text: "Scroll, and watch small marks breathe. Nothing to choose. Nothing to press. Just wonder first.",
  },
  {
    sign: "{ }",
    kicker: "02 — Hold",
    title: ["a brace holds", "a whole world"],
    text: "Colour, space and light live inside a pair of curly arms. The field bends, the world stays held.",
  },
  {
    sign: "; =",
    kicker: "03 — Become",
    title: ["a pause, then", "everything moves"],
    text: "One thought ends. A name gains life. Buttons answer, scores climb, small worlds wake up.",
  },
];

const signs = [
  { s: "<", name: "Open" },
  { s: ">", name: "Close" },
  { s: "{", name: "Hold" },
  { s: "}", name: "Release" },
  { s: ";", name: "Pause" },
  { s: "=", name: "Become" },
  { s: "/", name: "Path" },
  { s: "( )", name: "Call" },
];

function Wordmark() {
  return (
    <span className="shd-wordmark">
      R<span className="shd-idot">i</span>en<span className="shd-word-blue">Code</span>
    </span>
  );
}

/* Fresh shader-like canvas: layered sine ribbons + warped dot noise +
   drifting sign glyphs. Scroll progress bends hue, amplitude and speed. */
function ShaderCanvas({ progressRef }: { progressRef: React.RefObject<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const glyphs = ["<", ">", "{", "}", ";", "=", "/", "(", ")"];
    const motes = Array.from({ length: 90 }, (_, i) => ({
      x: (i * 137.5) % 100 / 100,
      y: (i * 89.3) % 100 / 100,
      r: 1 + (i % 4),
      s: 0.2 + (i % 7) * 0.12,
      g: glyphs[i % glyphs.length],
      big: i % 11 === 0,
    }));

    function resize() {
      const rect = canvas!.parentElement!.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t: number) {
      const p = progressRef.current ?? 0;
      const time = reduced ? 1.4 : t * 0.00045;
      // deep ink field, blue light grows with scroll
      ctx!.fillStyle = "#050B18";
      ctx!.fillRect(0, 0, w, h);

      const glow = ctx!.createRadialGradient(
        w * (0.22 + p * 0.56), h * (0.78 - p * 0.5), 0,
        w * (0.22 + p * 0.56), h * (0.78 - p * 0.5), Math.max(w, h) * 0.75
      );
      glow.addColorStop(0, "rgba(11,109,224,0.55)");
      glow.addColorStop(0.55, "rgba(11,109,224,0.16)");
      glow.addColorStop(1, "rgba(5,11,24,0)");
      ctx!.fillStyle = glow;
      ctx!.fillRect(0, 0, w, h);

      // warped dot noise
      const gap = 34;
      for (let x = gap / 2; x < w; x += gap) {
        for (let y = gap / 2; y < h; y += gap) {
          const wave =
            Math.sin(x * 0.006 + time * 2 + p * 6) *
            Math.cos(y * 0.007 - time * 1.6);
          const r = 0.8 + Math.max(0, wave) * 2.4;
          ctx!.beginPath();
          ctx!.arc(x, y + wave * 10, r, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(147,197,253,${0.10 + Math.max(0, wave) * 0.35})`;
          ctx!.fill();
        }
      }

      // sine ribbons
      const ribbons = 7;
      for (let i = 0; i < ribbons; i++) {
        const baseY = h * (0.18 + i * 0.115) + Math.sin(p * Math.PI) * (i - 3) * 14;
        const amp = 34 + i * 13 + p * 70;
        const freq = 0.0022 + i * 0.00045 + p * 0.0012;
        ctx!.beginPath();
        for (let x = -20; x <= w + 20; x += 8) {
          const y =
            baseY +
            Math.sin(x * freq + time * (1.6 + i * 0.22) + i * 1.3) * amp +
            Math.sin(x * freq * 2.7 - time * 2.2 + p * 9) * amp * 0.28;
          if (x === -20) ctx!.moveTo(x, y);
          else ctx!.lineTo(x, y);
        }
        const light = i % 3 === 0;
        ctx!.strokeStyle = light
          ? `rgba(255,255,255,${0.20 + i * 0.03})`
          : `rgba(59,154,255,${0.16 + i * 0.055})`;
        ctx!.lineWidth = light ? 1.4 : 2.6;
        ctx!.stroke();
      }

      // drifting sign motes
      ctx!.textAlign = "center";
      ctx!.textBaseline = "middle";
      for (const m of motes) {
        const drift = reduced ? 0 : (time * m.s * 40) % (h + 120);
        const x = m.x * w + Math.sin(time * 2 + m.y * 9) * 22;
        const y = ((m.y * h - drift) % (h + 120) + h + 120) % (h + 120) - 60;
        if (m.big) {
          ctx!.font = `800 ${54 + m.r * 16}px "Funnel Display", sans-serif`;
          ctx!.fillStyle = "rgba(255,255,255,0.10)";
          ctx!.fillText(m.g, x, y);
        } else {
          ctx!.beginPath();
          ctx!.arc(x, y, m.r, 0, Math.PI * 2);
          ctx!.fillStyle = "rgba(255,255,255,0.5)";
          ctx!.fill();
        }
      }

      if (!reduced) raf = requestAnimationFrame(draw);
    }

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [progressRef]);

  return <canvas ref={canvasRef} className="shd-canvas" aria-hidden="true" />;
}

export default function HomePage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let ticking = false;
    function update() {
      ticking = false;
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      progressRef.current = p;
      setProgress(p);
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const active = Math.min(2, Math.floor(progress * 3));

  return (
    <main className="shd">
      <div className="shd-track" ref={trackRef}>
        <section className="shd-stage" aria-label="Scroll Shaders">
          <ShaderCanvas progressRef={progressRef} />

          <header className="shd-top">
            <Wordmark />
            <span className="shd-top-mid">A field of living signs</span>
            <span>Site 03 / 20</span>
            <span>Scroll Shaders style</span>
          </header>

          <div className="shd-logos" aria-hidden="true">
            <span className="shd-logo shd-logo-a"><img src="/logos/html5.svg" alt="" /></span>
            <span className="shd-logo shd-logo-b"><img src="/logos/css3.svg" alt="" /></span>
            <span className="shd-logo shd-logo-c"><img src="/logos/javascript.svg" alt="" /></span>
          </div>

          {scenes.map((scene, i) => {
            const local = progress * 3 - i;
            const opacity = Math.max(0, 1 - Math.abs(local - 0.5) * 2.4);
            const isActive = i === active;
            return (
              <article
                key={scene.kicker}
                className={`shd-scene${isActive ? " is-active" : ""}`}
                style={{
                  opacity: Math.max(opacity, isActive ? 0.92 : 0),
                  transform: `translateY(${(0.5 - local) * 90}px) scale(${0.96 + opacity * 0.04})`,
                  pointerEvents: "none",
                }}
                aria-hidden={!isActive}
              >
                <span className="shd-giant-sign" aria-hidden="true">{scene.sign}</span>
                <p className="shd-kicker">{scene.kicker}</p>
                <h1 className="shd-title">
                  <span>{scene.title[0]}</span>
                  <span>{scene.title[1]}{i === 0 && <span className="shd-dot">.</span>}</span>
                </h1>
                <p className="shd-text">{scene.text}</p>
              </article>
            );
          })}

          <div className="shd-progress" aria-hidden="true">
            <span className="shd-progress-track">
              <span className="shd-progress-fill" style={{ transform: `scaleX(${progress})` }} />
            </span>
            <span>{String(active + 1).padStart(2, "0")} / 03</span>
            <span className="shd-scroll-word">scroll</span>
          </div>
        </section>
      </div>

      <section className="shd-calm" aria-label="The eight signs">
        <p className="shd-calm-kicker">After the storm</p>
        <h2>Eight signs,<br />standing still.</h2>
        <div className="shd-sign-row">
          {signs.map((s) => (
            <div className="shd-sign" key={s.name}>
              <strong aria-hidden="true">{s.s}</strong>
              <span>{s.name}</span>
            </div>
          ))}
        </div>
        <p className="shd-calm-text">
          Lesson, code and preview share one screen, so the wonder never
          has to wait. Open to wander — no account needed to look.
        </p>
      </section>

      <footer className="shd-footer">
        <Wordmark />
        <span>HTML · CSS · JavaScript</span>
        <span>English</span>
        <span>Site 03 / 20 · Scroll Shaders style</span>
      </footer>
    </main>
  );
}
