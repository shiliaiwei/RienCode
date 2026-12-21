"use client";

import { useEffect, useRef } from "react";
import IsoScene from "./IsoScene";
import { GlobeIcon } from "@primer/octicons-react";

/* Site 01/20 — FWA award-showcase style.
   Dark immersive, huge overlay type, code signs as art.
   No CTA. No lesson choice. Wonder first.
   Cursor glow + symbol parallax, transform only, rAF lerp. */
export default function FwaHero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const revealEls = document.querySelectorAll(".reveal");
    let io: IntersectionObserver | undefined;
    if (reduced) {
      revealEls.forEach((el) => el.classList.add("in"));
    } else {
      io = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("in"); io?.unobserve(e.target); }
        }),
        { threshold: 0.15 }
      );
      revealEls.forEach((el) => io?.observe(el));
    }
    if (reduced) return () => io?.disconnect();

    let tx = 0, ty = 0, cx = 0, cy = 0, gx = 70, gy = 30, tgx = 70, tgy = 30, raf = 0, running = true;
    const loop = () => {
      if (!running) return;
      cx += (tx - cx) * 0.055;
      cy += (ty - cy) * 0.055;
      gx += (tgx - gx) * 0.08;
      gy += (tgy - gy) * 0.08;
      root.style.setProperty("--mx", cx.toFixed(4));
      root.style.setProperty("--my", cy.toFixed(4));
      root.style.setProperty("--gx", gx.toFixed(2) + "%");
      root.style.setProperty("--gy", gy.toFixed(2) + "%");
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      tgx = ((e.clientX - r.left) / r.width) * 100;
      tgy = ((e.clientY - r.top) / r.height) * 100;
    };
    root.addEventListener("pointermove", onMove);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io?.disconnect();
      root.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <section className="fwa-hero" ref={ref}>
      <div className="fwa-glow" aria-hidden="true" />
      <div className="fwa-symbols" aria-hidden="true">
        <span className="fs fs-1">&lt;</span>
        <span className="fs fs-2">&gt;</span>
        <span className="fs fs-3">{"{"}</span>
        <span className="fs fs-4">{"}"}</span>
        <span className="fs fs-5">;</span>
        <span className="fs fs-6">=</span>
        <span className="fs fs-7">/</span>
        <span className="fs fs-8">( )</span>
      </div>

      <header className="fwa-top">
        <span className="fwa-brand">Rien<span>Code</span></span>
        <span className="fwa-meta">Site 01 / 20 · FWA style</span>
        <span className="fwa-lang"><GlobeIcon size={24} aria-hidden="true" />EN · <span lang="km">ខ្មែរ</span></span>
      </header>

      <div className="fwa-stage">
        <div className="fwa-visual" aria-hidden="true">
          <IsoScene accent="#0B6DE0" kind="landing" />
          <span className="fwa-visual-shade" />
          <span className="fwa-visual-meta">HTML · CSS · JavaScript — one living screen</span>
        </div>
        <h1 className="fwa-title">
          <span>Signs</span>
          <span className="outline">become</span>
          <span>code<em>.</em></span>
        </h1>
        <div className="fwa-under">
          <p lang="km">សញ្ញាតូចៗ ក្លាយជាទំព័រវេបពិត</p>
          <p>&lt; &gt; {"{ }"} ; = — tiny signs. Whole worlds built from them.</p>
        </div>
        <div className="fwa-logos" aria-hidden="true">
          <img src="/logos/html5.svg" alt="" />
          <img src="/logos/css3.svg" alt="" />
          <img src="/logos/javascript.svg" alt="" />
        </div>
      </div>

      <div className="fwa-foot">
        <span>Showcase 01 — Wonder</span>
        <span lang="km">រុករកដោយភ្នែកជាមុន</span>
        <span>Scroll the gallery ↓</span>
      </div>
    </section>
  );
}
