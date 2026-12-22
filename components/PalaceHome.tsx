"use client";

import { useEffect, useRef, useState } from "react";
import { animate, createTimeline, stagger } from "animejs";

const rooms = [
  {
    name: "HTML",
    sign: "< >",
    logo: "/logos/html5.svg",
    alt: "HTML5 logo",
    line: "The room of structure. Walls, doors and windows appear where a sign tells them to stand.",
    meta: "7 groups · about 60 lessons",
  },
  {
    name: "CSS",
    sign: "{ }",
    logo: "/logos/css3.svg",
    alt: "CSS3 logo",
    line: "The room of colour and light. The same walls learn to glow, breathe and arrange themselves.",
    meta: "8 groups · about 80 lessons",
  },
  {
    name: "JavaScript",
    sign: "; =",
    logo: "/logos/javascript.svg",
    alt: "JavaScript logo",
    line: "The room that moves. Quiet signs wake up, answer a touch and change the palace around you.",
    meta: "9 groups · about 120 lessons",
  },
];

const signs = [
  { sign: "< >", name: "Angle brackets", line: "A tag opens, a world begins." },
  { sign: "{ }", name: "Braces", line: "A brace holds a whole world." },
  { sign: ";", name: "Semicolon", line: "A pause, then everything moves." },
  { sign: "=", name: "Equals", line: "This becomes that." },
  { sign: "/", name: "Slash", line: "A path through the palace." },
  { sign: "( )", name: "Parentheses", line: "A whisper inside the sentence." },
  { sign: "#", name: "Hash", line: "A name tag for one special place." },
  { sign: ".", name: "Dot", line: "A family name many can share." },
];

export default function PalaceHome() {
  const rootRef = useRef<HTMLElement>(null);
  const [openSign, setOpenSign] = useState<string | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      root.querySelectorAll(".ph-reveal").forEach((el) => el.classList.add("ph-in"));
      return;
    }

    // Anime.js timeline: signs stagger in, sphere breathes, copy rises.
    const tl = createTimeline({ defaults: { ease: "outQuad" } });
    tl.add(root.querySelectorAll(".palace-hero .sign"), {
      opacity: [0, 1],
      scale: [0.6, 1],
      duration: 900,
      delay: stagger(110),
    })
      .add(
        root.querySelectorAll(".palace-copy > *"),
        { opacity: [0, 1], translateY: [26, 0], duration: 800, delay: stagger(140) },
        "-=650",
      )
      .add(
        root.querySelectorAll(".sphere"),
        { opacity: [0.4, 1], duration: 1100 },
        "-=700",
      );

    const spherePulse = animate(root.querySelectorAll(".sphere-sign"), {
      opacity: [0.75, 1],
      scale: [1, 1.06],
      duration: 2400,
      alternate: true,
      loop: true,
      ease: "inOutSine",
    });

    // Scroll reveal stagger for rooms, sign tiles, footer.
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const group = entry.target as HTMLElement;
          io.unobserve(group);
          group.querySelectorAll(".ph-reveal").forEach((el) => el.classList.add("ph-in"));
          animate(group.querySelectorAll(".ph-reveal"), {
            opacity: [0, 1],
            translateY: [34, 0],
            duration: 750,
            delay: stagger(95),
            ease: "outQuad",
            onComplete: () =>
              group.querySelectorAll(".ph-reveal").forEach((el) => el.classList.add("ph-in")),
          });
        });
      },
      { threshold: 0.05 },
    );
    root.querySelectorAll("[data-reveal-group]").forEach((el) => io.observe(el));

    // Pointer: sphere tilt + glow follow, arc reacts, signs repel.
    const hero = root.querySelector<HTMLElement>(".palace-hero");
    const signEls = Array.from(root.querySelectorAll<HTMLElement>(".palace-hero .sign"));
    let raf = 0;
    let px = 0.5;
    let py = 0.5;
    let tx = 0.5;
    let ty = 0.5;
    const loop = () => {
      px += (tx - px) * 0.07;
      py += (ty - py) * 0.07;
      if (hero) {
        hero.style.setProperty("--mx", px.toFixed(3));
        hero.style.setProperty("--my", py.toFixed(3));
        const rect = hero.getBoundingClientRect();
        const cx = rect.left + px * rect.width;
        const cy = rect.top + py * rect.height;
        signEls.forEach((el) => {
          const r = el.getBoundingClientRect();
          const dx = r.left + r.width / 2 - cx;
          const dy = r.top + r.height / 2 - cy;
          const dist = Math.hypot(dx, dy) || 1;
          const push = Math.max(0, 190 - dist) / 190;
          el.style.translate = `${(dx / dist) * push * 42}px ${(dy / dist) * push * 42}px`;
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onPointer = (e: PointerEvent) => {
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    };
    hero?.addEventListener("pointermove", onPointer);

    // Scroll parallax layers.
    const onScroll = () => {
      const y = window.scrollY;
      root.style.setProperty("--scroll", String(y));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      hero?.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      tl.pause();
      spherePulse.pause();
    };
  }, []);

  const roomTilt = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - y) * 9).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * 11).toFixed(2)}deg`);
    el.style.setProperty("--sx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--sy", `${(y * 100).toFixed(1)}%`);
  };
  const roomRest = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <main className="palace-home" ref={rootRef}>
      <section className="palace-hero">
        <div className="arc" aria-hidden="true" />
        <div className="arc arc-glow" aria-hidden="true" />
        <div className="arc arc-rim" aria-hidden="true" />
        <span className="sign s1" aria-hidden="true">{"{"}</span>
        <span className="sign s2" aria-hidden="true">{"}"}</span>
        <span className="sign s3" aria-hidden="true">;</span>
        <span className="sign s4" aria-hidden="true">=</span>
        <span className="sign s5" aria-hidden="true">&lt;</span>
        <span className="sign s6" aria-hidden="true">&gt;</span>
        <header className="palace-bar">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span style={{display:"inline-flex",alignItems:"center",gap:10}}><img className="brand-logo" src="/logo-primary.png" alt="" width={1219} height={689} /><span>RienCode</span></span>
          <span className="meta">HTML · CSS · JavaScript</span><a className="sign-in-link" href="/login">Sign in</a>
        </header>
        <div className="palace-copy">
          <h1>Step into your<br />Code Palace</h1>
          <p>Small signs, a smooth and quiet place to wander.<br />Wonder first, and watch code come alive.</p>
        </div>
        <div className="sphere" aria-hidden="true">
          <span className="sphere-cap" />
          <span className="sphere-sign">&lt;/&gt;</span>
          <span className="sphere-mouth" />
        </div>
        <div className="reflection" aria-hidden="true" />
      </section>

      <section id="rooms" className="ph-section ph-rooms" data-reveal-group>
        <p className="ph-kicker ph-reveal">Wander the palace</p>
        <h2 className="ph-reveal">Three quiet rooms</h2>
        <p className="ph-lead ph-reveal">No doors to choose, no hurry. Drift through each room and notice what the signs are doing.</p>
        <div className="ph-room-grid">
          {rooms.map((room) => (
            <article
              className="ph-room ph-reveal"
              key={room.name}
              tabIndex={0}
              onPointerMove={roomTilt}
              onPointerLeave={roomRest}
              aria-label={`${room.name} room`}
            >
              <span className="ph-room-spot" aria-hidden="true" />
              <span className="ph-room-sign" aria-hidden="true">{room.sign}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ph-room-logo" src={room.logo} alt={room.alt} width={64} height={64} />
              <h3>{room.name}</h3>
              <p>{room.line}</p>
              <span className="ph-room-meta">{room.meta}</span>
            </article>
          ))}
        </div>
      </section>

      <section id="signs" className="ph-section ph-signs" data-reveal-group>
        <p className="ph-kicker ph-reveal">The signs on the walls</p>
        <h2 className="ph-reveal">Small signs, big wonders</h2>
        <p className="ph-lead ph-reveal">Every sign in the palace has a job. Touch a sign and its meaning lights up.</p>
        <div className="ph-sign-grid">
          {signs.map((item) => {
            const open = openSign === item.name;
            return (
              <article
                className={`ph-sign-tile ph-reveal${open ? " ph-open" : ""}`}
                key={item.name}
                tabIndex={0}
                role="button"
                aria-expanded={open}
                aria-label={`${item.name} sign, reveal meaning`}
                onClick={() => setOpenSign(open ? null : item.name)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setOpenSign(open ? null : item.name);
                  }
                }}
              >
                <span className="ph-sign-glyph" aria-hidden="true">{item.sign}</span>
                <h3>{item.name}</h3>
                <p className="ph-sign-meaning">{item.line}</p>
              </article>
            );
          })}
        </div>
      </section>

      <footer id="wonder" className="ph-footer" data-reveal-group>
        <span className="ph-footer-sign ph-reveal" aria-hidden="true">&lt;/&gt;</span>
        <h2 className="ph-reveal">Wonder first.</h2>
        <p className="ph-reveal">The palace stays open. Come back and wander whenever curiosity calls.</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span className="ph-reveal" style={{display:"inline-flex",alignItems:"center",gap:14}}><img className="ph-footer-logo" src="/logo-primary.png" alt="" width={1219} height={689} /><span>RienCode</span></span>
        <div className="ph-footer-cols ph-reveal">
          <div className="ph-footer-col">
            <h3>Rooms</h3>
            <span>HTML · structure</span>
            <span>CSS · colour and light</span>
            <span>JavaScript · movement</span>
          </div>
          <div className="ph-footer-col">
            <h3>Signs</h3>
            <span className="ph-footer-signs" aria-label="Code signs">
              {["< >", "{ }", ";", "=", "/", "( )", "#", "."].map((g) => (
                <span className="ph-footer-glyph" key={g} tabIndex={0}>{g}</span>
              ))}
            </span>
            <span>Touch a sign, it glows.</span>
          </div>
          <div className="ph-footer-col">
            <h3>Wonder</h3>
            <span>Explore first</span>
            <span>Small signs, big wonders</span>
            <span>Code comes alive</span>
          </div>
        </div>
        <div className="ph-footer-bar">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span style={{display:"inline-flex",alignItems:"center",gap:10}}><img className="brand-logo" src="/logo-primary.png" alt="" width={1219} height={689} /><span>RienCode</span></span>
          <span className="meta">HTML · CSS · JavaScript</span><a className="sign-in-link" href="/login">Sign in</a>
        </div>
      </footer>
    </main>
  );
}
