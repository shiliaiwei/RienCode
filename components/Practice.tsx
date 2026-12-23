"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "@/components/LearningLink";
import { Dialog, Button } from "@cloudflare/kumo";
import SettingsDialog from "./SettingsDialog";
import PracticeHint from "./PracticeHint";
import { Avatar, TrackLogo } from "./LearningUI";
import { Theory, MissionList } from "./LessonGuide";
import { Processor } from "./lidar/Circuit";
import { partFor } from "@/lib/parts";
import { courseLink, lessonName } from "@/lib/course-view";
import {
  BookOpen,
  ArrowRight,
  ArrowCounterClockwise,
  CaretRight,
  CheckCircle,
  Clock,
  CloudCheck,
  Sparkle,
  Code,
  FileCode,
  ShieldCheck,
  Play,
  Stop,
  X,
} from "@phosphor-icons/react";
import {
  practiceAddress,
  lessonId,
  tracks,
  catalog,
  type Track,
  type Drill,
} from "@/lib/path";
import { mission } from "@/lib/missions";
import { starterFiles, filenames, type Language } from "@/lib/workspace";
import { unlock, setSound } from "./Celebrate";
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
  photo,
  sound,
  mode,
}: {
  sound?: boolean;
  mode?: "dark" | "light";
  track: Track;
  drill: Drill;
  index: number;
  total: number;
  owner: string;
  photo?: string | null;
}) {
  const key = track.key,
    id = lessonId(key, index);
  const part = partFor(key, index);
  const { tasks, starter, definition } = mission(key, index, drill);
  const initial = useMemo(() => starterFiles(key, starter), [key, starter]);
  const [tab, choose] = useState<Language>(key),
    [muted, mute] = useState(sound === false);
  const [runJS, run] = useState(false);
  const [position, setPosition] = useState("Ln 1, Col 1");
  const {
    files,
    edit,
    ready,
    sync,
    steps,
    attempts,
    xpEarned,
    reward,
    retry, conflict, resolveConflict,
    notice,
    message,
    record,
  } = useWorkspace(owner, id, key, index, initial);
  const { elapsed, failed } = useActiveTime(
    id,
    ready ? owner : undefined,
    "practice",
  );
  const done = steps === 2;
  const next = catalog(key)[index + 1];
  const nextName = next ? lessonName(next) : "Course complete";
  const nextHref = next ? practiceAddress(key, index + 1) : "/profile";
  const chooseFile = (language: Language) => {
    if (ready && tab !== language) { choose(language); record(language); setPosition("Ln 1, Col 1"); }
  };
  const [splash, setSplash] = useState(false);
  const props = { track, drill, index };
  useEffect(() => {
    if (mode) document.documentElement.dataset.mode = mode;
    let enabled = sound;
    if (enabled === undefined) {
      try {
        enabled = localStorage.getItem("practice-muted") !== "1";
      } catch {
        enabled = true;
      }
    }
    mute(!enabled);
    setSound(enabled);
  }, [sound, mode]);
  useEffect(() => {
    if (!reward) return;
    setSplash(true);
    const timer = setTimeout(() => setSplash(false), 4600);
    return () => clearTimeout(timer);
  }, [reward]);
  const feedback = notice || (failed ? "Time sync failed" : message);
  return (
    <main
      className="workspace"
      onKeyDown={(e) => {
        if (e.key === "Escape") setSplash(false);
        if (!muted) unlock();
      }}
      onPointerDown={() => {
        if (!muted) unlock();
      }}
    >
      <header className="ws-nav">
        <Link href="/" className="ws-brand" aria-label="RienCode home">
          <img src="/logo-primary.png" width={30} height={30} alt=""/>
          <span>RienCode</span>
        </Link>
        <div className="ws-breadcrumb">
          <Link href={courseLink(track, index, "practice")} title={track.name + " lessons"} className="ws-course">
            <TrackLogo track={track} size={22}/><span>{track.name}</span>
          </Link>
          <CaretRight size={12} className="ws-crumb-separator" />
          <span className="ws-title">{lessonName(drill)}</span>
        </div>
        <span className="ws-count" title={"Lesson " + (index + 1) + " of " + total}>{index + 1}<span> / {total}</span></span>
        <span className="ws-timer" title="Active time this session"><Clock size={17}/>{clock(elapsed)}</span>
        <SettingsDialog/>
        <Avatar photo={photo}/>
      </header>
      <section className={"ws-task" + (done ? " ws-complete" : "")} aria-label="Current mission">
        <div className="ws-scan-art" aria-hidden="true">
          <i className="ws-orbit ws-orbit-1"/><i className="ws-orbit ws-orbit-2"/><i className="ws-orbit ws-orbit-3"/>
          <div className="ws-art-points"/>
          <Processor language={key}/>
          <span className="ws-scan-cross"/>
        </div>
        <div className="ws-copy">
          <div className="ws-mission-top">
            <span className="ws-stage">Part {part.number} · {part.name}</span>
            <span className="ws-stage-dot"/>
            <span className="ws-current-step">{done ? "Complete" : "Mission " + (steps + 1) + " of 2"}</span>
          </div>
          <h1 aria-live="polite">{done ? "Lesson complete" : tasks[Math.min(steps, 1)]}</h1>
          <div className="ws-task-note">
            {done ? <p>Both missions finished. Your progress is saved.</p> : (
              <>
                <button type="button" className="ws-target-file" disabled={!ready} onClick={() => chooseFile(key)} title="Open the mission file"><FileCode size={16}/>{filenames[key]}</button>
                <p>{definition}</p>
              </>
            )}
          </div>
          <div className="ws-actions">
            <Dialog.Root>
              <Dialog.Trigger render={p => (
                <button {...p} className="ws-secondary ws-notes-button" aria-label="Lesson notes" title="Lesson notes">
                  <BookOpen size={18} aria-hidden/><span>Notes</span>
                </button>
              )}/>
              <Dialog className="rc-notes rc-settings kumo-double-dialog">
                <div className="rc-titlebar">
                  <Dialog.Title>{lessonName(drill)}</Dialog.Title>
                  <Dialog.Close render={p => (<Button {...p} variant="ghost" aria-label="Close lesson"><X size={19}/></Button>)}/>
                </div>
                <Theory {...props}/>
                <MissionList tasks={tasks} steps={steps}/>
              </Dialog>
            </Dialog.Root>
            {!done && <PracticeHint id={id} owner={owner} steps={steps}/>}
            <span className="ws-attempts" title="Code checks in this lesson">{attempts} {attempts === 1 ? "check" : "checks"}</span>
          </div>
        </div>
        <div className="ws-checkpoints">
          <div className="ws-checkpoint-head">
            <span>Progress</span>
            <span><b>{xpEarned}</b> / 15 XP</span>
          </div>
          <div className="ws-checkpoint-track" aria-label={steps + " of 2 missions complete"}>
            {[0,1].map(i => (
              <div className={"ws-checkpoint" + (steps > i ? " is-earned" : steps === i ? " is-active" : "")} key={i}>
                <div className="ws-checkpoint-line"><span/><i/></div>
                <div className="ws-checkpoint-detail">
                  <span>{steps > i ? <CheckCircle size={15} weight="fill"/> : <Code size={15}/>} Mission {i + 1}</span>
                  <b>{steps > i ? "5 XP" : "+5 XP"}</b>
                </div>
              </div>
            ))}
          </div>
          <div className="ws-bonus"><Sparkle size={14}/><span>{done ? "Completion bonus earned" : "Complete both for a +5 XP bonus"}</span></div>
          {done ? (
            <Link className="ws-next is-ready" href={nextHref}>
              <span><small>{next ? "Next lesson" : "Course finished"}</small><strong>{next ? nextName : "View your collection"}</strong></span><ArrowRight size={20}/>
            </Link>
          ) : (
            <div className="ws-next" title={nextName}>
              <span><small>{next ? "Up next" : "Final lesson"}</small><strong>{nextName}</strong></span><ArrowRight size={17}/>
            </div>
          )}
        </div>
      </section>
      {splash && reward && (
        <aside className="ws-reward-toast" role="status" aria-live="polite" key={reward.at}>
          <div className="ws-reward-art" aria-hidden="true">
            <i/><i/><i/><Processor language={key}/>
            <span className="ws-reward-scan"/>
          </div>
          <div className="ws-reward-info">
            <span>{reward.levelUp ? "Level " + reward.level + " unlocked" : reward.complete ? "Lesson complete" : "Mission complete"}</span>
            <strong>+{reward.xp} <small>XP</small></strong>
            <p>{reward.complete ? (next ? "Next: " + nextName : "Course complete") : "One mission closer."}</p>
          </div>
          <button type="button" title="Dismiss reward" aria-label="Dismiss reward" onClick={() => setSplash(false)}><X size={17}/></button>
        </aside>
      )}
      <WorkspacePreview
        files={ready ? files : initial}
        language={key}
        runJS={ready && runJS}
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
                  chooseFile(t.key);
                }}
              >
                <img
                  alt=""
                  width={17}
                  height={17}
                  src={"/logos/" + t.symbol + ".svg"}
                />
                <span className="ws-short">
                  {t.key === "javascript" ? "JS" : t.name}
                </span>
                <span className="ws-long">{filenames[t.key]}</span>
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
          <div className="practice-code">
            <div className="rc-loading" role="status">
              <span>Loading files…</span>
              <div />
            </div>
          </div>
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
              <ShieldCheck size={16}/>
              Isolated preview · Auto-check on
            </>
          )}
        </span>
        {conflict && <div className="ws-conflict-actions"><button onClick={() => void resolveConflict(true)}>Keep my draft</button><button onClick={() => void resolveConflict(false)}>Load saved draft</button></div>}
        {sync === "Local only" && !conflict && (
          <button
            onClick={() => {
              if (notice.startsWith("Changes")) retry();
              else window.location.reload();
            }}
          >
            Retry sync
          </button>
        )}
        <span className="ws-total">{done ? "2 / 2 missions" : steps + " / 2 missions"}</span>
      </footer>
    </main>
  );
}
