"use client";

import Link from "next/link";
import { makePreview } from "@/lib/workspace";
import { useMemo, useState } from "react";

type Tab = "html" | "css" | "js";

const START: Record<Tab, string> = {
  html: "<h1>Hello RienCode</h1>\n<p>I build my first page.</p>\n<button>Start</button>",
  css: "h1 { color: #0B6DE0; }\n.card {\n  background: #111827;\n  color: white;\n  padding: 24px;\n  border-radius: 20px;\n}",
  js: "let xp = 0;\nfunction learn() {\n  xp += 10;\n  document.body.innerHTML =\n    '<h1>XP ' + xp + '</h1>';\n}\nlearn();",
};

const CHIPS: Record<Tab, { label: string; code: string }[]> = {
  html: [
    { label: "Change heading", code: "<h1>I can code</h1>\n<p>HTML is easy.</p>\n<button>Next</button>" },
    { label: "Add list", code: "<h1>My skills</h1>\n<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n  <li>JavaScript</li>\n</ul>" },
  ],
  css: [
    { label: "Red card", code: "h1 { color: #E11D48; }\n.card {\n  background: #E11D48;\n  color: white;\n  padding: 24px;\n  border-radius: 20px;\n}" },
    { label: "Big title", code: "h1 { font-size: 56px; }\n.card {\n  background: #0B6DE0;\n  color: white;\n  padding: 24px;\n  border-radius: 20px;\n}" },
  ],
  js: [
    { label: "XP +50", code: "let xp = 40;\nxp += 50;\ndocument.body.innerHTML =\n  '<h1>Level up</h1><p>XP ' + xp + '</p>';" },
    { label: "Say hello", code: "let name = 'RienCode';\ndocument.body.innerHTML =\n  '<h1>Hello ' + name + '</h1>';" },
  ],
};

const LESSON: Record<Tab, { title: string; kh: string; text: string }> = {
  html: { title: "HTML first.", kh: "បង្កើតទំព័រដំបូងរបស់អ្នក", text: "Type code in the middle. See your page change live on the right." },
  css: { title: "Make it beautiful.", kh: "តុបតែងទំព័ររបស់អ្នក", text: "Change color, spacing and layout. Preview updates as you type." },
  js: { title: "Make it move.", kh: "បង្កើតអន្តរកម្មពិត", text: "Run real JavaScript. Earn XP when your code works." },
};

export default function PlaygroundHero({ compact = false }: { compact?: boolean }) {
  const [tab, setTab] = useState<Tab>("html");
  const [run, setRun] = useState(false);
  const [code, setCode] = useState<Record<Tab, string>>(START);

  const srcDoc = useMemo(() => {
    const base = "body{font-family:Familjen Grotesk,system-ui,sans-serif;margin:0;padding:32px;color:#111827}h1{font-family:Funnel Display,sans-serif;font-size:40px;letter-spacing:-.015em;margin:0 0 12px}p{color:#4b5563;font-size:17px;line-height:1.6}button{background:#E11D48;color:#fff;border:0;border-radius:12px;padding:12px 20px;font-weight:800;font-size:15px}li{font-size:19px;margin:8px 0}";
    const files = { html: tab === "css" ? '<div class="card"><h1>Hello RienCode</h1><p>My styled page.</p></div>' : tab === "html" ? code.html.slice(0, 15000) : "",
      css: base + (tab === "css" ? code.css.slice(0, 15000) : ""), javascript: tab === "js" ? code.js.slice(0, 15000) : "" };
    return makePreview(files, tab === "js" ? "javascript" : tab, tab === "js" && run);
  }, [tab, code, run]);

  const lesson = LESSON[tab];

  return (
    <section className={`play${compact ? " play-compact" : ""}`} aria-label="RienCode live code playground">
      {!compact && (
        <div className="play-head">
          <h1>Code. See it <span className="red">live.</span> Level <span className="blue">up.</span></h1>
          <p lang="km">សាកល្បងសរសេរកូដនៅទីនេះ មើលលទ្ធផលភ្លាមៗ</p>
        </div>
      )}

      <div className="play-tabs" role="tablist" aria-label="Language">
        {([["html", "HTML", "/logos/html5.svg"], ["css", "CSS", "/logos/css3.svg"], ["js", "JavaScript", "/logos/javascript.svg"]] as const).map(([id, label, logo]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "active" : ""} onClick={() => { setRun(false); setTab(id); }}>
            <img src={logo} alt="" />{label}
          </button>
        ))}
      </div>

      <div className="play-grid">
        <div className="play-lesson">
          <p className="play-step">{tab === "html" ? "01" : tab === "css" ? "02" : "03"} / 03</p>
          <h2>{lesson.title}</h2>
          <p className="play-kh" lang="km">{lesson.kh}</p>
          <p className="play-text">{lesson.text}</p>
          {!compact && <p className="play-free">View course free. No login to start.</p>}
          {!compact && <Link className="btn btn-red btn-lg" href="/learn">Start Lesson 1</Link>}
        </div>

        <div className="play-code">
          <div className="play-bar"><span>{tab === "html" ? "index.html" : tab === "css" ? "style.css" : "app.js"}</span><b>EDIT</b></div>
          <textarea
            aria-label={`${tab} code editor`}
            value={code[tab]}
            maxLength={15000}
            spellCheck={false}
            onChange={(e) => setCode({ ...code, [tab]: e.target.value })}
          />
          <div className="play-chips">
            {tab === "js" && <button type="button" onClick={() => setRun(!run)}>{run ? "Stop JS" : "Run JS"}</button>}
            <span>Try:</span>
            {CHIPS[tab].map((c) => (
              <button key={c.label} type="button" onClick={() => setCode({ ...code, [tab]: c.code })}>{c.label}</button>
            ))}
            <button type="button" onClick={() => setCode({ ...code, [tab]: START[tab] })}>Reset</button>
          </div>
        </div>

        <div className="play-preview">
          <div className="play-bar light"><span>Preview</span><b className="live-dot">LIVE</b></div>
          <iframe title="Live preview" sandbox={tab === "js" && run ? "allow-scripts" : ""} referrerPolicy="no-referrer" srcDoc={srcDoc} />
        </div>
      </div>
    </section>
  );
}
