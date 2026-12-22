"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowCounterClockwise,
  CaretRight,
  Check,
  CheckCircle,
  Clock,
  CloudCheck,
  Lightbulb,
  Play,
  SpeakerHigh,
  SpeakerSlash,
  Stop,
  Target,
  X,
} from "@phosphor-icons/react";
import {
  practiceAddress,
  lessonId,
  tracks,
  type Track,
  type Drill,
} from "@/lib/path";
import { mission } from "@/lib/missions";
import { starterFiles, filenames, type Language } from "@/lib/workspace";
import { unlock } from "./Celebrate";
import { useActiveTime } from "./useActiveTime";
import useWorkspace from "./useWorkspace";
import CodePad from "./CodePad";
import WorkspacePreview from "./WorkspacePreview";

function clock(seconds: number) {
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .slice(seconds >= 3600 ? 0 : 1)
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

export default function Practice({
  track,
  drill,
  index,
  total,
  owner,
}: {
  track: Track;
  drill: Drill;
  index: number;
  total: number;
  owner: string;
}) {
  const key = track.key,
    id = lessonId(key, index);
  const { example, definition, tasks, starter } = mission(key, index, drill);
  const initial = useMemo(() => starterFiles(key, starter), [key, starter]);
  const [tab, choose] = useState<Language>(key),
    [muted, mute] = useState(false);
  const [hint, setHint] = useState(false),
    [runJS, run] = useState(false);
  const [position, setPosition] = useState("Ln 1, Col 1");
  const {
    files,
    edit,
    ready,
    sync,
    steps,
    claimed,
    claiming,
    claim,
    notice,
    message,
    record,
    check,
  } = useWorkspace(owner, id, key, index, initial);
  const { elapsed, failed } = useActiveTime(
    id,
    ready ? owner : undefined,
    "practice",
  );
  const done = steps === 2;
  const router = useRouter();
  const percent = steps * 50;
  useEffect(() => {
    try {
      mute(localStorage.getItem("practice-muted") === "1");
    } catch {}
  }, []);
  useEffect(() => { setHint(false); }, [steps]);
  useEffect(() => { if (done && !claimed && !claiming) void claim(); }, [done, claimed]);
  useEffect(() => {
    if (!done || !claimed) return;
    const t = setTimeout(() => router.push(index + 1 === total ? "/profile" : practiceAddress(key, index + 1)), 2800);
    return () => clearTimeout(t);
  }, [done, claimed, index, total, key, router]);
  function sound() {
    mute(!muted);
    try {
      localStorage.setItem("practice-muted", muted ? "0" : "1");
    } catch {}
    record(muted ? "sound" : "mute");
    if (muted) unlock();
  }
  const feedback = notice || (failed ? "Time sync failed" : message);
  return (
    <main
      className="workspace"
      onKeyDown={(e) => {
        if (e.key === "Escape") setHint(false);
        if (!muted) unlock();
      }}
      onPointerDown={() => {
        if (!muted) unlock();
      }}
    >
      <header className="ws-nav">
        <Link
          href="/dashboard"
          className="ws-back"
          title="My learning"
          aria-label="My learning"
        >
          <ArrowLeft size={18} />
          <span>RienCode</span>
        </Link>
        <Link className="ws-course" href={"/courses/" + key}>
          {track.name}
        </Link>
        <CaretRight size={13} />
        <span className="ws-title">{drill.title}</span>
        <span className="ws-count">
          {index + 1} / {total}
        </span>
        <span className="ws-timer" title="Active time this session">
          <Clock size={17} />
          {clock(elapsed)}
        </span>
        <button
          title={muted ? "Enable sound" : "Mute sound"}
          aria-label={muted ? "Enable sound" : "Mute sound"}
          onClick={sound}
        >
          {muted ? <SpeakerSlash size={19} /> : <SpeakerHigh size={19} />}
        </button>
      </header>
      <section className={"ws-task" + (done ? " ws-complete" : "")} aria-label="Current mission">
        <div className="ws-target">
          {done ? <CheckCircle size={27} /> : <Target size={27} />}
        </div>
        <div className="ws-copy" aria-live="polite">
          <div className="ws-label">
            {done ? "2 of 2 missions" : "Mission " + (steps + 1) + " of 2"}
            <span className="ws-trail" aria-hidden="true">
              <i data-done={steps > 0} />
              <i data-done={done} />
            </span>
            <span>{done ? (claimed ? "15 XP" : "10 XP") : "+5 XP"}</span>
          </div>
          <h1>{done ? "Lesson complete" : tasks[steps]}</h1>
          <div className="ws-progress" aria-label={"Mission progress " + percent + " percent"}><i style={{ width: percent + "%" }} /><b>{percent}%</b></div>
        </div>
        <div className="ws-actions">
          {!done ? (
            <button
              className="ws-secondary"
              aria-expanded={hint}
              onMouseEnter={() => { if (!hint) record("hint"); setHint(true); }}
              onMouseLeave={() => setHint(false)}
              onFocus={() => setHint(true)}
              onClick={() => { if (!hint) record("hint"); setHint(!hint); }}
            >
              <Lightbulb size={18} />
              Hint
            </button>
          ) : (
<span className="ws-auto-claim">{claimed ? "Auto-claimed +5 XP" : "Auto-claiming XP..."}</span>
          )}
          {done ? (
            <Link
              className="ws-primary"
              href={
                index + 1 === total
                  ? "/profile"
                  : practiceAddress(key, index + 1)
              }
            >
              {index + 1 === total ? "Rewards" : "Next lesson"}
              <ArrowRight size={18} />
            </Link>
          ) : (
            <button className="ws-primary" disabled={!ready} onClick={check}>
              <Check size={18} weight="bold" />
              Check
            </button>
          )}
        </div>
        {hint && (
          <aside className="ws-hint" onCopy={(e) => e.preventDefault()} onCut={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()} onMouseEnter={() => setHint(true)} onMouseLeave={() => setHint(false)}>
            <button aria-label="Close hint" onClick={() => setHint(false)}>
              <X size={16} />
            </button>
            <p>{definition}</p>
            <pre>{example}</pre>
          </aside>
        )}
      </section>
      <WorkspacePreview
        files={files}
        language={key}
        runJS={runJS}
        record={record}
      >
        <div className="ws-tools">
          <div className="ws-tabs" role="group" aria-label="Code files">
            {tracks.map((t) => (
              <button
                key={t.key}
                aria-pressed={tab === t.key}
                title={filenames[t.key]}
                disabled={!ready}
                onClick={() => {
                  if (tab !== t.key) {
                    choose(t.key);
                    record(t.key);
                    setPosition("Ln 1, Col 1");
                  }
                }}
              >
                <img
                  alt=""
                  width={17}
                  height={17}
                  src={"/logos/" + t.symbol + ".svg"}
                />
                {t.key === "javascript" ? "JS" : t.name}
              </button>
            ))}
          </div>
          <button
            title="Reset current file"
            aria-label="Reset current file"
            disabled={!ready}
            onClick={() => {
              if (
                confirm("Reset " + filenames[tab] + " to the starter code?")
              ) {
                edit(tab, initial[tab]);
                record("reset");
              }
            }}
          >
            <ArrowCounterClockwise size={17} />
          </button>
          <button
            className="ws-run"
            disabled={!ready}
            title={
              runJS ? "Stop live JS" : "Run JavaScript and update on edits"
            }
            aria-pressed={runJS}
            onClick={() => {
              run(!runJS);
              record(runJS ? "stop" : "run");
            }}
          >
            {runJS ? (
              <Stop size={14} weight="fill" />
            ) : (
              <Play size={14} weight="fill" />
            )}
            {runJS ? "Stop" : "Run JS"}
          </button>
        </div>
        {ready ? (
          <CodePad
            language={tab}
            value={files[tab]}
            locked={false}
            onEdit={(value) => edit(tab, value)}
            onPosition={setPosition}
          />
        ) : (
          <div className="practice-code" />
        )}
        <div className="ws-bar">
          <span>{filenames[tab]}</span>
          <span>{position}</span>
          <span>
            {sync === "Saved" && <CloudCheck size={16} />} {sync}
          </span>
        </div>
      </WorkspacePreview>
      <footer className="ws-status">
        <span role="status" className={notice || failed ? "ws-warning" : ""}>
          {feedback || (
            <>
              <span className="ws-dot" />
              Auto-check · {filenames[key]}
            </>
          )}
        </span>
        <Link href="/dashboard">
          My learning <ArrowRight size={15} />
        </Link>
      </footer>
    </main>
  );
}
