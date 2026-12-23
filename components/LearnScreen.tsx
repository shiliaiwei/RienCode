"use client";
import dynamic from "next/dynamic";
import { makePreview } from "@/lib/workspace";
import { useEffect, useState } from "react";
import { Badge, Button, LayerCard, Text } from "@cloudflare/kumo";
import { groups, lesson } from "@/lib/lessons";
import KumoShell from "@/components/KumoShell";
import { ArrowCounterClockwise, CaretRight, CheckCircle, Code, Eye, Lightbulb, Translate } from "@phosphor-icons/react";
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
    <KumoShell title="Learn">
      <div className="grid gap-4 p-4 xl:grid-cols-[300px_1fr_1fr]" style={{ height: "calc(100vh - 48px)" }}>
        <LayerCard className="kumo-double overflow-auto p-5">
          <div className="grid gap-3" lang={lang === "kh" ? "km" : "en"}>
            <div className="flex flex-wrap items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logos/html5.svg" alt="HTML5 logo" width={24} height={24} />
              <Badge variant="secondary">HTML, Lesson 1, {lesson.xp} XP</Badge>
              <span className="flex-1" />
              <Button variant="ghost" size="sm" onClick={() => setLang(lang === "en" ? "kh" : "en")}>
                <Translate size={16} />{lang === "en" ? <span lang="km">ខ្មែរ</span> : "English"}
              </Button>
            </div>
            <Text as="h1" variant="heading" size="lg">{lang === "en" ? lesson.title : lesson.titleKh}</Text>
            <ol className="grid list-decimal gap-2 pl-5">
              {lesson.steps.map((s) => <li key={s}><Text as="span">{s}</Text></li>)}
            </ol>
            <div className="grid gap-1 border-t border-kumo-line pt-3">
              {groups.map((g) => (
                <div key={g.name} className="flex items-center justify-between">
                  <Text variant="secondary" size="sm">{g.name}</Text>
                  <Badge variant="secondary">{g.count}</Badge>
                </div>
              ))}
            </div>
            {msg ? <Text as="p" variant="secondary">{msg}</Text> : null}
          </div>
        </LayerCard>
        <LayerCard className="kumo-double flex min-h-0 flex-col overflow-hidden">
          <div className="flex items-center gap-2 border-b border-kumo-line px-3 py-2">
            <Code size={16} /><Text variant="heading">index.html</Text>
            <span className="flex-1" />
            <Button variant="ghost" size="sm" onClick={() => setMsg(lesson.hint)}><Lightbulb size={16} />Hint</Button>
            <Button variant="secondary" size="sm" onClick={() => setCode(lesson.starter)}><ArrowCounterClockwise size={16} />Reset</Button>
            <Button variant="primary" size="sm" onClick={check}><CheckCircle size={16} />Check answer</Button>
          </div>
          <div className="min-h-0 flex-1">
            <Editor height="100%" language="html" theme="vs-dark" value={code}
              onChange={(v) => setCode(v || "")}
              options={{ fontSize: 15, minimap: { enabled: false }, wordWrap: "on", formatOnPaste: true, quickSuggestions: true, suggestOnTriggerCharacters: true }} />
          </div>
        </LayerCard>
        <LayerCard className="kumo-double flex min-h-0 flex-col overflow-hidden">
          <div className="flex items-center gap-2 border-b border-kumo-line px-3 py-2">
            <Eye size={16} /><Text variant="heading">Live Preview</Text>
            <span className="flex-1" />
            <Button variant="secondary" size="sm">Next lesson<CaretRight size={16} /></Button>
          </div>
          <div className="min-h-0 flex-1"><iframe title="preview" sandbox="" referrerPolicy="no-referrer" srcDoc={makePreview({ html: code, css: "", javascript: "" }, "html", false)} /></div>
        </LayerCard>
      </div>
    </KumoShell>
  );
}
