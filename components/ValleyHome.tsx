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
  const imgRef = useRef<HTMLImageElement>(null);
  const [code, setCode] = useState(starter);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setActive((v) => (v + 1) % symbols.length), 3600);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, w = 0, h = 0, mx = .5, my = .62, tx = .5, ty = .62;
    const pulses: { x: number; y: number; t: number }[] = [];
    const resize = () => { const r = canvas.getBoundingClientRect(); const d = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    resize(); addEventListener("resize", resize);
    const move = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; };
    const tap = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); pulses.push({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, t: performance.now() }); };
    canvas.parentElement?.addEventListener("pointermove", move);
    canvas.parentElement?.addEventListener("pointerdown", tap);
    let lastPulse = 0;
    const draw = (now: number) => {
      mx += (tx - mx) * .045; my += (ty - my) * .045;
      if (imgRef.current) imgRef.current.style.transform = `scale(1.06) translate(${(0.5 - mx) * 18}px, ${(0.5 - my) * 10}px)`;
      ctx.clearRect(0, 0, w, h);
      if (!reduced && now - lastPulse > 2800) { pulses.push({ x: .28 + Math.random() * .44, y: .55 + Math.random() * .25, t: now }); lastPulse = now; }
      const glow = ctx.createRadialGradient(mx * w, my * h, 0, mx * w, my * h, Math.max(w, h) * .34);
      glow.addColorStop(0, "rgba(84,239,223,.16)"); glow.addColorStop(1, "rgba(84,239,223,0)");
      ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i], age = (now - p.t) / 2200;
        if (age > 1) { pulses.splice(i, 1); continue; }
        ctx.beginPath(); ctx.arc(p.x * w, p.y * h, age * Math.max(w, h) * .42, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(188,255,86,${(1 - age) * .55})`; ctx.lineWidth = 1.5; ctx.stroke();
      }
      for (let i = 0; i < 90; i++) {
        const x = ((i * 137.5 + now * .008 * (1 + i % 5)) % (w + 40)) - 20;
        const y = h * (.42 + ((i * 53) % 55) / 100) + Math.sin(now / 900 + i) * 5;
        ctx.fillStyle = i % 9 === 0 ? "rgba(188,255,86,.85)" : "rgba(84,239,223,.55)";
        ctx.fillRect(x, y, 1.6, 1.6);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", resize); canvas.parentElement?.removeEventListener("pointermove", move); canvas.parentElement?.removeEventListener("pointerdown", tap); };
  }, []);

  const [sign, name, text, sample] = symbols[active];
  return (
    <div className="rc-home">
      <header className="rc-header"><Brand /><a className="rc-sign-in" href="/login">Sign in</a></header>
      <main>
        <section className="rc-hero" aria-label="Learn to code with RienCode">
          <div className="rc-horizon"><img ref={imgRef} src="/homepage-valley.png" alt="" fetchPriority="high" /><canvas ref={canvasRef} className="rc-glints" aria-hidden="true" /></div>
          <div className="rc-hero-logo" aria-hidden="true"><img src="/logo-primary.png" alt="" /></div>
          <div className="rc-title"><h1><span>Learn to code</span><br /><span>with RienCode</span><span className="rc-caret" aria-hidden="true" /></h1></div>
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
