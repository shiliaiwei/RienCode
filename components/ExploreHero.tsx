"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import IsoScene from "./IsoScene";
import { ArrowDownIcon, GlobeIcon, MarkGithubIcon } from "@primer/octicons-react";

/* Explore-first hero: a reactive code world, not a lesson picker.
   Mouse / touch moves parallax layers (transform only, rAF lerp).
   Reduced motion: static, everything readable. */
export default function ExploreHero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Scroll reveal for the whole page */
    const revealEls = document.querySelectorAll(".reveal");
    let io: IntersectionObserver | undefined;
    if (reduced) {
      revealEls.forEach((el) => el.classList.add("in"));
    } else {
      io = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("in"); io?.unobserve(e.target); }
        }),
        { threshold: 0.18 }
      );
      revealEls.forEach((el) => io?.observe(el));
    }

    if (reduced) return () => io?.disconnect();

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, running = true;
    const loop = () => {
      if (!running) return;
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      root.style.setProperty("--mx", cx.toFixed(4));
      root.style.setProperty("--my", cy.toFixed(4));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const onLeave = () => { tx = 0; ty = 0; };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io?.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section className="x-hero" ref={ref}>
      <div className="x-fluid" aria-hidden="true">
        <i className="blob blob-blue" /><i className="blob blob-red" /><i className="blob blob-ink" /><i className="blob blob-sky" />
      </div>
      <div className="x-dots" aria-hidden="true" />

      <header className="x-header">
        <Link href="/" className="x-brand" aria-label="RienCode home">Rien<span>Code</span></Link>
        <nav className="x-nav" aria-label="Explore">
          <a href="#story">Story</a>
          <a href="#world">World</a>
          <a href="#projects">Projects</a>
          <a href="#path">Path</a>
        </nav>
        <div className="x-header-right">
          <span className="x-lang"><GlobeIcon size={24} aria-hidden="true" />EN · <span lang="km">ខ្មែរ</span></span>
          <a href="https://github.com/shiliaiwei/riencode" aria-label="RienCode on GitHub"><MarkGithubIcon size={24} aria-hidden="true" /></a>
        </div>
      </header>

      <div className="x-stage">
        <div className="x-copy">
          <h1>Code is<br />a <em>place.</em><br />Come explore.</h1>
          <p className="x-kh" lang="km">ចូលមករុករកពិភពកូដជាមួយគ្នា</p>
          <p className="x-line">HTML, CSS and JavaScript, built live in front of you. Move your mouse. Scroll the story.</p>
        </div>

        <div className="x-world" aria-hidden="true">
          <div className="x-card x-card-scene">
            <IsoScene accent="#0B6DE0" kind="landing" />
          </div>
          <div className="x-card x-card-code">
            <span className="x-card-bar"><i /><i /><i /><b>hello.html</b></span>
            <code>
              <span>&lt;h1&gt;Hello, world&lt;/h1&gt;</span>
              <span>&lt;p&gt;I built this.&lt;/p&gt;</span>
              <span className="x-cursor">&lt;button&gt;Play&lt;/button&gt;</span>
            </code>
          </div>
          <div className="x-card x-card-preview">
            <strong>Hello, world</strong>
            <span>I built this.</span>
            <b>Play</b>
          </div>
          <img className="x-float x-float-html" src="/logos/html5.svg" alt="" />
          <img className="x-float x-float-css" src="/logos/css3.svg" alt="" />
          <img className="x-float x-float-js" src="/logos/javascript.svg" alt="" />
          <span className="x-chip x-chip-xp">+10 XP</span>
          <span className="x-chip x-chip-live">● live preview</span>
        </div>
      </div>

      <a className="x-explore" href="#story">
        <span>Explore</span>
        <ArrowDownIcon size={24} aria-hidden="true" />
      </a>
    </section>
  );
}
