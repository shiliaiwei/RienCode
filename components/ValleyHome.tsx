"use client";
import { useEffect, useRef, useState } from "react";

const languages = [
  ["HTML", "/logos/html5.svg", "Give a page its structure. Tags tell the browser which words form a heading, a link or a paragraph."],
  ["CSS", "/logos/css3.svg", "Set the colors and spacing. With CSS, a page can fit a phone just as well as a desktop."],
  ["JavaScript", "/logos/javascript.svg", "Make the page respond. A function can turn a tap into a pulse of light across the valley."],
];
const symbols = [
  ["<>", "Angle brackets", "In HTML, angle brackets wrap a tag name. This one marks the main heading on a page.", "<h1>Mountain view</h1>"],
  ["{}", "Braces", "In CSS, braces hold the styles that apply to a selector. Here they hold the color for every heading.", "h1 { color: aqua; }"],
  [";", "Semicolon", "A semicolon separates one CSS declaration from the next. Here it separates color from size.", "p { color: lime; font-size: 18px; }"],
  ["=", "Equals sign", "In JavaScript, a single equals sign assigns a value. Here the variable speed gets the number 4.", "let speed = 4;"],
  ["/", "Slash", "A slash at the start of an HTML closing tag tells the browser where the element ends.", "<p>End of the trail.</p>"],
  ["()", "Parentheses", "In JavaScript, parentheses after a function name call it. Values inside are passed to the function.", "Math.round(3.8)"],
  ["#", "Hash", "In a CSS selector, a hash targets an element by its unique ID. This rule changes the color of the element named sky.", "#sky { color: teal; }"],
  [".", "Dot", "A dot before a CSS class name selects every element with that class. Here all the peaks get the same color.", ".peak { color: white; }"],
];
const starter = `<style>\n  h1 { color: #bcff56; font-size: 42px; }\n</style>\n<h1>Hello, world!</h1>\n<p>My first web page.</p>`;

function Brand() {
  return <a className="rc-brand" href="/" aria-label="RienCode home"><img src="/logo-primary.png" alt="" /><span>RienCode</span></a>;
}

export default function ValleyHome() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLImageElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const foreRef = useRef<HTMLImageElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const [code, setCode] = useState(starter);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setActive((v) => (v + 1) % symbols.length), 3600);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Deterministic LiDAR-style scan particles over the terrain and sky.
    let seed = 15643;
    const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const particles = Array.from({ length: 850 }, (_, i) => {
      const sky = i < 90;
      return {
        x: rand(),
        y: sky ? 0.06 + rand() * 0.3 : 0.4 + Math.pow(rand(), 0.72) * 0.6,
        d: 0.25 + rand() * 0.75,
        s: 0.7 + rand() * 1.5,
        phase: rand() * Math.PI * 2,
        lime: rand() < 0.14,
      };
    });
    // Glow sprite, drawn for bright scan points (same technique as the original preview).
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 40;
    const sctx = sprite.getContext("2d");
    if (sctx) {
      const g = sctx.createRadialGradient(20, 20, 0, 20, 20, 20);
      g.addColorStop(0, "white");
      g.addColorStop(0.12, "#98fff7");
      g.addColorStop(0.3, "rgba(0,236,204,.45)");
      g.addColorStop(1, "rgba(2,238,190,0)");
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 40, 40);
    }
    const towers: [number, number, number][] = [
      [0.185, 0.355, 0.745], [0.41, 0.475, 0.6], [0.488, 0.488, 0.565], [0.53, 0.493, 0.545],
    ];
    const pipeline: [number, number][] = [
      [0.565, 0.545], [0.625, 0.575], [0.655, 0.615], [0.62, 0.68],
      [0.66, 0.74], [0.78, 0.8], [0.92, 0.87], [1.03, 0.94],
    ];
    const river: [number, number][] = [
      [0.53, 0.545], [0.5, 0.6], [0.44, 0.66], [0.455, 0.72], [0.4, 0.82], [0.42, 0.97],
    ];

    let raf = 0, w = 0, h = 0;
    let nx = 0, ny = 0;            // smoothed parallax -1..1
    let hoverX = 0, hoverY = 0;    // mouse-move target
    let dragX = 0, dragY = 0;      // drag-rotate offset, springs back slowly
    let velX = 0, velY = 0;        // drag inertia
    let px = 0.5, py = 0.62;       // pointer position for highlight glow
    let pointerSeen = false;
    let lastPointer = 0;
    let dragging = false;
    let downX = 0, downY = 0, moved = 0;
    const pulses: { x: number; y: number; t: number }[] = [];

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const d = Math.min(devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    resize();
    addEventListener("resize", resize);

    const pos = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    };
    const onMove = (e: PointerEvent) => {
      const p = pos(e);
      px = p.x; py = p.y;
      pointerSeen = true;
      lastPointer = performance.now();
      if (dragging) {
        const dx = p.x - downX, dy = p.y - downY;
        moved = Math.max(moved, Math.hypot(dx, dy));
        velX = dx * 2.4; velY = dy * 2.4;
        dragX = Math.max(-0.85, Math.min(0.85, dragX + dx * 2.4));
        dragY = Math.max(-0.6, Math.min(0.6, dragY + dy * 2.4));
        downX = p.x; downY = p.y;
      } else {
        hoverX = (p.x - 0.5) * 2;
        hoverY = (p.y - 0.5) * 2;
      }
    };
    const onDown = (e: PointerEvent) => {
      const p = pos(e);
      dragging = true; moved = 0;
      downX = p.x; downY = p.y;
      px = p.x; py = p.y;
      pointerSeen = true;
      lastPointer = performance.now();
      velX = velY = 0;
      hero.setPointerCapture?.(e.pointerId);
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      // Click / tap without drag = scan pulse, as in the original preview.
      if (moved < 0.012) pulses.push({ x: px, y: py, t: performance.now() });
      lastPointer = performance.now();
      try { hero.releasePointerCapture?.(e.pointerId); } catch { /* already released */ }
    };
    const onLeave = () => { pointerSeen = false; };
    const onKey = (e: KeyboardEvent) => {
      const step = 0.16;
      if (e.key === "ArrowLeft") dragX = Math.max(-0.85, dragX - step);
      else if (e.key === "ArrowRight") dragX = Math.min(0.85, dragX + step);
      else if (e.key === "ArrowUp") dragY = Math.max(-0.6, dragY - step);
      else if (e.key === "ArrowDown") dragY = Math.min(0.6, dragY + step);
      else if (e.key === "Enter" || e.key === " ") pulses.push({ x: 0.5, y: 0.62, t: performance.now() });
      else return;
      e.preventDefault();
      lastPointer = performance.now();
    };
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerdown", onDown);
    hero.addEventListener("pointerup", onUp);
    hero.addEventListener("pointercancel", onUp);
    hero.addEventListener("pointerleave", onLeave);
    hero.addEventListener("keydown", onKey);

    let lastPulse = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const rect = hero.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;

      // Auto drift when idle, so the valley is alive with no controller.
      const idle = now - lastPointer > 3000;
      const autoX = reduced ? 0 : Math.sin(now * 0.00016) * 0.5;
      const autoY = reduced ? 0 : Math.cos(now * 0.00011) * 0.28;
      if (!dragging) {
        dragX += velX; dragY += velY;
        velX *= 0.94; velY *= 0.94;
        dragX *= 0.996; dragY *= 0.996; // slow spring back to centre
      }
      const tx = Math.max(-1, Math.min(1, (idle ? autoX : hoverX * 0.75) + dragX));
      const ty = Math.max(-1, Math.min(1, (idle ? autoY : hoverY * 0.75) + dragY));
      nx += (tx - nx) * 0.055;
      ny += (ty - ny) * 0.055;

      // Layered parallax: foreground terrain/pipeline moves most, sky least.
      if (backRef.current) backRef.current.style.transform = `scale(1.13) translate(${nx * 12}px, ${ny * 7}px)`;
      if (imgRef.current) imgRef.current.style.transform = `scale(1.09) translate(${nx * -26}px, ${ny * -14}px)`;
      if (foreRef.current) foreRef.current.style.transform = `scale(1.14) translate(${nx * -54}px, ${ny * -28}px)`;
      if (logoRef.current) logoRef.current.style.transform = `translate(calc(-50% + ${nx * 10}px), ${ny * 6}px)`;
      if (titleRef.current) titleRef.current.style.transform = `translate(${nx * 7}px, ${ny * 4}px)`;

      ctx.clearRect(0, 0, w, h);
      if (!reduced && now - lastPulse > 3400) {
        pulses.push({ x: 0.24 + Math.random() * 0.52, y: 0.54 + Math.random() * 0.26, t: now });
        lastPulse = now;
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        if (now - pulses[i].t > 2400) pulses.splice(i, 1);
      }

      // Pointer highlight glow following the mouse / touch.
      if (pointerSeen || dragging) {
        const glow = ctx.createRadialGradient(px * w, py * h, 0, px * w, py * h, Math.max(w, h) * 0.3);
        glow.addColorStop(0, "rgba(84,239,223,.30)");
        glow.addColorStop(0.5, "rgba(84,239,223,.10)");
        glow.addColorStop(1, "rgba(84,239,223,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
      }

      // Diagonal LiDAR scan sweep, always running.
      const scanX = reduced ? 2 : ((now * 0.00007) % 1.35) - 0.17;
      const scanGrad = ctx.createLinearGradient((scanX - 0.09) * w, 0, (scanX + 0.09) * w, h * 0.25);
      scanGrad.addColorStop(0, "rgba(84,239,223,0)");
      scanGrad.addColorStop(0.5, "rgba(84,239,223,.13)");
      scanGrad.addColorStop(1, "rgba(84,239,223,0)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, 0, w, h);

      const foreOffX = nx * -54, foreOffY = ny * -28;
      const midOffX = nx * -26, midOffY = ny * -14;

      // River glow.
      ctx.beginPath();
      river.forEach(([x, y], i) => {
        const X = x * w + midOffX, Y = y * h + midOffY;
        i === 0 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y);
      });
      ctx.strokeStyle = "rgba(84,239,223,.35)";
      ctx.lineWidth = 2;
      ctx.shadowColor = "rgba(84,239,223,.9)";
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Pipeline glow, brighter near pointer and when the scan sweep passes.
      const pipeNear = pointerSeen ? Math.max(0, 1 - Math.hypot(px - 0.78, py - 0.78) / 0.45) : 0;
      const pipeScan = Math.max(0, 1 - Math.abs(scanX - 0.78) / 0.12);
      const pipeAlpha = 0.3 + pipeNear * 0.55 + pipeScan * 0.45;
      ctx.beginPath();
      pipeline.forEach(([x, y], i) => {
        const X = x * w + foreOffX, Y = y * h + foreOffY;
        i === 0 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y);
      });
      ctx.strokeStyle = `rgba(188,255,86,${Math.min(1, pipeAlpha)})`;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = "rgba(188,255,86,.95)";
      ctx.shadowBlur = 16 + pipeNear * 22;
      ctx.stroke();
      ctx.strokeStyle = "rgba(220,255,250,.75)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Transmission tower glow.
      for (const [x, top, base] of towers) {
        const X = x * w + midOffX;
        const near = pointerSeen ? Math.max(0, 1 - Math.hypot(px - x, py - (top + base) / 2) / 0.34) : 0;
        const swept = Math.max(0, 1 - Math.abs(scanX - x) / 0.1);
        const a = 0.22 + near * 0.7 + swept * 0.5;
        ctx.beginPath();
        ctx.moveTo(X, top * h + midOffY);
        ctx.lineTo(X, base * h + midOffY);
        ctx.strokeStyle = `rgba(190,255,248,${Math.min(1, a)})`;
        ctx.lineWidth = 1.4;
        ctx.shadowColor = "rgba(84,239,223,1)";
        ctx.shadowBlur = 12 + near * 26;
        ctx.stroke();
        ctx.shadowBlur = 0;
        const node = 26 + near * 34 + swept * 18;
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(sprite, X - node / 2, top * h + midOffY - node / 2, node, node);
        ctx.globalAlpha = 1;
      }

      // Scan particles: twinkle, sweep, pointer highlight and pulse rings.
      for (const p of particles) {
        const X = p.x * w + nx * -46 * p.d + (reduced ? 0 : Math.sin(now * 0.0004 + p.phase) * 4);
        const Y = p.y * h + ny * -24 * p.d + (reduced ? 0 : Math.cos(now * 0.0005 + p.phase) * 3);
        if (X < -10 || X > w + 10 || Y < -10 || Y > h + 10) continue;
        let bright = reduced ? 0.35 : 0.22 + 0.3 * Math.max(0, Math.sin(now * 0.0016 + p.phase)) ** 3;
        const band = Math.abs(p.x - scanX + (p.y - 0.62) * 0.1);
        if (band < 0.07) bright += 0.85 * (1 - band / 0.07) ** 2;
        if (pointerSeen || dragging) {
          const dist = Math.hypot(X - px * w, Y - py * h);
          if (dist < 150) bright += 0.95 * (1 - dist / 150);
        }
        for (const pulse of pulses) {
          const age = (now - pulse.t) / 2400;
          const ring = Math.abs(Math.hypot(X - pulse.x * w, Y - pulse.y * h) / Math.max(w, h) - age * 0.53);
          if (ring < 0.05) bright += 1.5 * (1 - ring / 0.05) * (1 - age);
        }
        if (bright < 0.08) continue;
        const size = p.s * (0.7 + p.d * 0.7) + bright * 1.5;
        if (bright > 0.8) {
          const node = 14 + bright * 10;
          ctx.globalAlpha = Math.min(1, bright * 0.8);
          ctx.drawImage(sprite, X - node / 2, Y - node / 2, node, node);
        }
        ctx.globalAlpha = Math.min(1, bright);
        ctx.fillStyle = p.lime ? "#dcff55" : "#79fff5";
        ctx.fillRect(X - size / 2, Y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;

      // Pulse rings.
      for (const pulse of pulses) {
        const age = (now - pulse.t) / 2400;
        for (const [scale, alpha, width] of [[0.53, 0.65, 2], [0.44, 0.3, 1.2]] as const) {
          ctx.beginPath();
          ctx.arc(pulse.x * w, pulse.y * h, age * Math.max(w, h) * scale, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(188,255,86,${(1 - age) * alpha})`;
          ctx.lineWidth = width;
          ctx.shadowColor = "rgba(188,255,86,.9)";
          ctx.shadowBlur = 12;
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerdown", onDown);
      hero.removeEventListener("pointerup", onUp);
      hero.removeEventListener("pointercancel", onUp);
      hero.removeEventListener("pointerleave", onLeave);
      hero.removeEventListener("keydown", onKey);
    };
  }, []);

  const [sign, name, text, sample] = symbols[active];
  return (
    <div className="rc-home">
      <header className="rc-header"><Brand /><a className="rc-sign-in" href="/login">Sign in</a></header>
      <main>
        <section ref={heroRef} className="rc-hero" tabIndex={0} aria-label="Learn to code with RienCode. Interactive valley: move or drag to explore, click or tap to scan.">
          <div className="rc-horizon" aria-hidden="true">
            <img ref={backRef} className="rc-valley-back" src="/homepage-valley.png" alt="" draggable={false} />
            <img ref={imgRef} className="rc-valley-mid" src="/homepage-valley.png" alt="" fetchPriority="high" draggable={false} />
            <img ref={foreRef} className="rc-valley-fore" src="/homepage-valley.png" alt="" draggable={false} />
            <canvas ref={canvasRef} className="rc-glints" />
          </div>
          <div ref={logoRef} className="rc-hero-logo" aria-hidden="true"><img src="/logo-primary.png" alt="" draggable={false} /></div>
          <div ref={titleRef} className="rc-title"><h1><span>Learn to code</span><br /><span>with RienCode</span><span className="rc-caret" aria-hidden="true" /></h1></div>
        </section>
        <section className="rc-section" id="languages"><h2>HTML, CSS, JavaScript</h2>
          <div className="rc-languages">{languages.map(([n, logo, d]) => <article key={n}><h3><img src={logo} alt="" width={26} height={26} />{n}</h3><p>{d}</p></article>)}</div>
        </section>
        <section className="rc-section" id="playground"><div className="rc-intro"><h2>Code. See it live.</h2></div>
          <div className="rc-workspace">
            <div className="rc-file"><div className="rc-bar"><span>index.html</span></div><div className="rc-editor"><pre aria-hidden="true">{code.split("\n").map((_, i) => i + 1).join("\n")}</pre><textarea aria-label="Edit HTML and CSS" value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} /></div></div>
            <div className="rc-output"><div className="rc-bar"><span>Preview</span></div><div className="rc-result"><iframe title="Preview" sandbox="allow-scripts" srcDoc={`<style>html{background:transparent}body{padding:22px 12px 60px;box-sizing:border-box;color:#e8f6f3;font-family:system-ui,sans-serif}*{max-width:100%}h1{letter-spacing:-.035em;line-height:1.12;margin:0 0 12px}p{margin:0}</style>${code}`} /></div></div>
          </div>
        </section>
        <section className="rc-section rc-symbols" id="symbols">
          <div className="rc-dictionary"><h2>Code symbols</h2>
            <div className="rc-keys" role="group" aria-label="Code symbols">{symbols.map(([s], i) => <button key={s} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>{s}</button>)}</div>
            <div className="rc-definition" aria-live="polite"><h3>{name}</h3><p>{text}</p><code>{sample}</code></div>
          </div>
          <div className="rc-glyph" key={sign} aria-hidden="true" style={{ fontSize: "clamp(8rem,18vw,18rem)", textAlign: "center", color: "#54efdf", lineHeight: 1 }}>{sign}</div>
        </section>
      </main>
      <footer className="rc-footer"><div className="rc-footer-inner">
        <div><Brand /><p>Learn to code in English and Khmer.</p></div>
        <nav aria-label="Page links"><h3>Explore</h3><a href="#languages">Languages</a><a href="#playground">Playground</a><a href="#symbols">Symbols</a></nav>
        <nav aria-label="Lessons and account"><h3>RienCode</h3><a href="/learn">HTML lessons</a><a href="/login">Sign in</a><a href="/profile">Profile</a></nav>
      </div><div className="rc-credits"><span>© {new Date().getFullYear()} RienCode</span><a href="#languages">Back to top</a></div></footer>
    </div>
  );
}
