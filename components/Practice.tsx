"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "@/components/LearningLink";
import { Dialog, Button } from "@cloudflare/kumo";
import PracticeHint from "./PracticeHint";
import { Avatar, TrackLogo, ProgressLine } from "./LearningUI";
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
  Trophy,
  Play,
  SpeakerHigh,
  SpeakerSlash,
  Stop,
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
import { unlock, ambient } from "./Celebrate";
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
}: {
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
    [muted, mute] = useState(false);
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
    retry,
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
  const [splash, setSplash] = useState(false);
  const props = { track, drill, index };
  useEffect(() => {
    try {
      mute(localStorage.getItem("practice-muted") === "1");
    } catch {}
  }, []);
  useEffect(() => {
    if (muted || done) return;
    return ambient();
  }, [muted, done]);
  useEffect(() => {
    if (!reward) return;
    setSplash(true);
    const timer = setTimeout(() => setSplash(false), 2400);
    return () => clearTimeout(timer);
  }, [reward]);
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
        if (e.key === "Escape") setSplash(false);
        if (!muted) unlock();
      }}
      onPointerDown={() => {
        if (!muted) unlock();
      }}
    >
      <header className="ws-nav">
        <Link
          href={courseLink(track, index, "practice")}
          title={track.name + " lessons"}
          className="ws-course"
        >
          <TrackLogo track={track} size={23} />
          {track.name}
        </Link>
        <CaretRight size={13} />
        <span className="ws-part">
          Part {part.number} · {part.name}
        </span>
        <CaretRight size={13} className="ws-part" />
        <span className="ws-title">
          {lessonName(drill)}
          {drill.term ? " · " + drill.term : ""}
        </span>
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
        <Avatar photo={photo} />
      </header>
      <section
        className={"ws-task" + (done ? " ws-complete" : "")}
        aria-label="Current mission"
      >
        <Processor language={key} />
        <div className="ws-copy" aria-live="polite">
          <div className="ws-label">
            <strong>Hands-on</strong>
            {done ? (
              <>
                <CheckCircle size={18} />
                Both missions complete
              </>
            ) : (
              "Mission " + (steps + 1) + " of 2"
            )}
            <span>{done ? xpEarned + " XP earned" : "+5 XP"}</span>
          </div>
          <h1>{done ? "Lesson complete" : tasks[steps]}</h1>
          <p>{done ? tasks.join(" ") : definition}</p>
        </div>
        <div className="ws-mission-progress">
          <div>
            <span>
              {attempts} {attempts === 1 ? "attempt" : "attempts"}
            </span>
            <strong>{steps * 50}%</strong>
          </div>
          <ProgressLine
            value={steps}
            total={2}
            label="Mission progress"
            hue={done ? "#43dda1" : undefined}
          />
        </div>
        <div className="ws-actions">
          <Dialog.Root>
            <Dialog.Trigger
              render={(p) => (
                <button
                  {...p}
                  className="ws-secondary ws-notes-button"
                  aria-label="Lesson theory"
                  title="Lesson notes"
                >
                  <BookOpen size={20} aria-hidden />
                  <span>Theory</span>
                </button>
              )}
            />
            <Dialog className="rc-notes rc-settings kumo-double-dialog">
              <div className="rc-titlebar">
                <Dialog.Title>{lessonName(drill)}</Dialog.Title>
                <Dialog.Close
                  render={(p) => (
                    <Button {...p} variant="ghost" aria-label="Close lesson">
                      <X size={19} />
                    </Button>
                  )}
                />
              </div>
              <Theory {...props} />
              <MissionList tasks={tasks} steps={steps} />
            </Dialog>
          </Dialog.Root>
          {done ? (
            <Link
              className="ws-primary"
              href={
                index + 1 === total
                  ? "/profile"
                  : practiceAddress(key, index + 1)
              }
            >
              {index + 1 === total ? "Profile" : "Next lesson"}
              <ArrowRight size={17} />
            </Link>
          ) : (
            <PracticeHint id={id} owner={owner} steps={steps} />
          )}
        </div>
      </section>
      {splash && (
        <div
          className="ws-splash"
          role="status"
          onClick={() => setSplash(false)}
        >
          <div>
            <Trophy size={44} />
            <h2>Lesson complete!</h2>
            <span>+{reward} XP · Bonus included</span>
          </div>
        </div>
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
              <span className="ws-dot" />
              Auto-check · {filenames[key]}
            </>
          )}
        </span>
        {sync === "Local only" && (
          <button
            onClick={() => {
              if (notice.startsWith("Changes")) retry();
              else window.location.reload();
            }}
          >
            Retry sync
          </button>
        )}
        <span className="ws-total">{xpEarned} XP earned</span>
      </footer>
    </main>
  );
}
