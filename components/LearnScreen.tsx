"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { groups, lesson } from "@/lib/lessons";
const Editor = dynamic(async () => {
  const monaco = await import("monaco-editor");
  const { loader, default: Ed } = await import("@monaco-editor/react");
  loader.config({ monaco });
  return Ed;
}, { ssr: false });

export default function LearnScreen() {
  const [code, setCode] = useState(lesson.starter);
  const [msg, setMsg] = useState("");
  const [lang, setLang] = useState<"en" | "kh">("en");
  useEffect(() => {
    const saved = localStorage.getItem("riencode:" + lesson.id);
    if (saved) setCode(saved);
  }, []);
  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem("riencode:" + lesson.id, code), 400);
    return () => clearTimeout(t);
  }, [code]);
  const check = async () => {
    const ok = /<h1>[\s\S]*<\/h1>/i.test(code) && /<p>[\s\S]*<\/p>/i.test(code);
    if (!ok) { setMsg("Try again. Need <h1> and <p>."); return; }
    try {
      const r = await fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lessonId: lesson.id, xp: lesson.xp, savedCode: code }) });
      const d = await r.json().catch(() => ({}));
      setMsg(d.saved ? `Correct. +${lesson.xp} XP saved.` : `Correct. +${lesson.xp} XP. Sign in to save progress.`);
    } catch { setMsg(`Correct. +${lesson.xp} XP.`); }
  };
  return (
    <main>
      <header>
        <img src="/logo-white.png" alt="RienCode" style={{height:32,width:"auto",display:"block",background:"#ffffff"}} /><span>HTML</span><span>CSS</span><span>JavaScript</span>
        <span className="sp" />
        <button onClick={() => setLang(lang === "en" ? "kh" : "en")}>{lang === "en" ? <span lang="km">ខ្មែរ</span> : "English"}</button>
        <a href="/login">Sign in to save progress</a>
      </header>
      <section className="grid">
        <aside lang={lang === "kh" ? "km" : "en"}>
          <p className="label">HTML · Lesson 1 · {lesson.xp} XP</p>
          <h1>{lang === "en" ? lesson.title : lesson.titleKh}</h1>
          <ol>{lesson.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <div className="groups">{groups.map((g) => <p key={g.name}>{g.name} <b>{g.count}</b></p>)}</div>
          <p className="msg">{msg}</p>
        </aside>
        <div className="pane">
          <div className="bar"><span>index.html</span><span className="sp" />
            <button onClick={() => setMsg(lesson.hint)}>Hint</button>
            <button onClick={() => setCode(lesson.starter)}>Reset</button>
            <button className="primary" onClick={check}>Check answer</button>
          </div>
          <Editor height="100%" language="html" theme="vs-dark" value={code}
            onChange={(v) => setCode(v || "")}
            options={{ fontSize: 15, minimap: { enabled: false }, wordWrap: "on", formatOnPaste: true, quickSuggestions: true, suggestOnTriggerCharacters: true }} />
        </div>
        <div className="pane">
          <div className="bar"><span>Live Preview</span><span className="sp" /><button>Next lesson</button></div>
          <iframe title="preview" sandbox="allow-scripts" srcDoc={code} />
        </div>
      </section>
    </main>
  );
}
