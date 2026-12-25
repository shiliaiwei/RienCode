"use client";
import { useEffect, useMemo, useState } from "react";
import { htmlLanguage } from "@codemirror/lang-html";
import { cssLanguage } from "@codemirror/lang-css";
import { javascriptLanguage } from "@codemirror/lang-javascript";
import { highlightCode, classHighlighter } from "@lezer/highlight";
import type { Track } from "@/lib/path";
import {
  ArrowCounterClockwise,
  Code,
  Play,
  Pause,
  PencilSimple,
} from "@phosphor-icons/react/dist/ssr";
import { filenames, makePreview, starterFiles } from "@/lib/workspace";

import dynamic from "next/dynamic";
const ExampleEditor = dynamic(() => import("./ExampleEditor"), { ssr: false });

const languages = {
  html: htmlLanguage,
  css: cssLanguage,
  javascript: javascriptLanguage,
};
function tokenize(language: Track["key"], sample: string) {
  const lines: { value: string; classes: string; start: number }[][] = [[]];
  let start = 0;
  highlightCode(
    sample,
    languages[language].parser.parse(sample),
    classHighlighter,
    (value, classes) => {
      lines[lines.length - 1].push({ value, classes, start });
      start += value.length;
    },
    () => {
      lines.push([]);
      start++;
    },
  );
  return lines;
}
export default function LiveExample({
  language,
  sample,
  interactive = false,
}: {
  language: Track["key"];
  sample: string;
  interactive?: boolean;
}) {
  const lines = useMemo(() => tokenize(language, sample), [language, sample]);
  const [end, setEnd] = useState(sample.length);
  const [playing, setPlaying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(sample);
  const [run, setRun] = useState<{ value: string; id: number } | null>(null);
  const js = language === "javascript";
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setEnd(0);
      setPlaying(true);
    }
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () =>
        setEnd((n) =>
          Math.min(sample.length, n + Math.ceil(sample.length / 85)),
        ),
      42,
    );
    return () => window.clearInterval(timer);
  }, [playing, sample]);
  useEffect(() => {
    if (playing && end === sample.length) setPlaying(false);
  }, [end, sample, playing]);
  const value = editing ? draft : sample.slice(0, end);
  const [preview, setPreview] = useState(sample);
  useEffect(() => {
    if (js) return;
    const timer = setTimeout(() => setPreview(value), editing ? 180 : 0);
    return () => clearTimeout(timer);
  }, [value, editing, js]);
  function replay() {
    setEnd(0);
    setPlaying(true);
    setRun(null);
  }
  const controls = (
    <button
      type="button"
      onClick={() => {
        if (end === sample.length) replay();
        else setPlaying(!playing);
      }}
    >
      {playing ? (
        <>
          <Pause size={16} />
          Pause
        </>
      ) : end === sample.length ? (
        <>
          <ArrowCounterClockwise size={16} />
          Replay
        </>
      ) : (
        <>
          <Play size={16} />
          Play
        </>
      )}
    </button>
  );
  const code = (
    <pre className="live-code">
      <code aria-label={sample}>
        {lines.map((line, i) => (
          <span key={i} className="theory-line" aria-hidden>
            {line.map(({ start, value, classes }) => {
              const visible = Math.max(0, end - start);
              return (
                <span key={start} className={classes}>
                  {value.slice(0, visible)}
                  {visible < value.length && (
                    <span style={{ visibility: "hidden" }}>
                      {value.slice(visible)}
                    </span>
                  )}
                </span>
              );
            })}
          </span>
        ))}
      </code>
    </pre>
  );
  if (!interactive)
    return (
      <>
        <div className="rc-file">
          <Code size={18} />
          {filenames[language]}
          {controls}
        </div>
        {code}
      </>
    );
  return (
    <div className="demo">
      <div className="demo-pane">
        <div className="demo-title">
          <Code size={19} />
          {filenames[language]}
          <button
            onClick={() => {
              setPlaying(false);
              setEnd(sample.length);
              setDraft(sample);
              setRun(null);
              setEditing(!editing);
            }}
          >
            {editing ? (
              <>
                <ArrowCounterClockwise size={16} />
                Reset
              </>
            ) : (
              <>
                <PencilSimple size={16} />
                Edit
              </>
            )}
          </button>
        </div>
        {editing ? (
          <ExampleEditor
            initial={sample}
            language={language}
            onChange={setDraft}
          />
        ) : (
          code
        )}
      </div>
      <div className="demo-output">
        <div className="demo-title">
          <i />
          Preview
          {js && (
            <button
              onClick={() => setRun({ value, id: (run?.id ?? 0) + 1 })}
              disabled={!editing && end !== sample.length}
            >
              <Play size={15} />
              Run
            </button>
          )}
        </div>
        {js && !run ? (
          <p>Press Run to try the JavaScript.</p>
        ) : (
          <Preview
            key={run?.id ?? language}
            language={language}
            value={run?.value ?? preview}
            run={js}
          />
        )}
      </div>
      <div className="demo-controls">
        {editing ? (
          <span>
            {js
              ? "Run to see your changes."
              : "Your edits are local to this example."}
          </span>
        ) : (
          <>
            {controls}
            <input
              aria-label="Example playback"
              type="range"
              min={0}
              max={sample.length}
              value={end}
              onChange={(e) => {
                setPlaying(false);
                setEnd(Number(e.target.value));
                setRun(null);
              }}
            />
            <span>{Math.round((100 * end) / sample.length)}%</span>
          </>
        )}
      </div>
    </div>
  );
}

function Preview({
  language,
  value,
  run,
}: {
  language: Track["key"];
  value: string;
  run: boolean;
}) {
  const source = useMemo(
    () => makePreview(starterFiles(language, value), language, run),
    [language, value, run],
  );
  return (
    <iframe sandbox="allow-scripts" title="Example preview" srcDoc={source} />
  );
}
