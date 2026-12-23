"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CheckCircle, LockSimple, X } from "@phosphor-icons/react";
import { profileUnlocks, type Unlock } from "@/lib/unlocks";
import type { ProfileData } from "./ProfileClient";
import ProfileActivity from "./ProfileActivity";
import { RewardArt, SaveArtwork } from "./RewardArt";
import "./profile-unlocks.css";

const definitions: Record<string, string> = {
  first: "A bootloader starts the operating system when a computer powers on.",
  five: "A wildcard matches a range of values. In a file search, *.css can match every CSS file.",
  xp: "A power supply converts electrical power into the voltages a computer needs.",
  trio: "A network hub forwards incoming data to every other connected port.",
  twenty:
    "A breakpoint pauses a running program so you can inspect its variables.",
  half: "Peak memory is the most memory a program uses at any point during a run.",
  "html-ten":
    "An HTML element gives content a role. For example, <p> marks a paragraph.",
  "html-all":
    "The DOM tree represents the nodes in a document and the relationships between them.",
  "css-ten":
    "A CSS selector matches elements to style. For example, .card matches elements with the card class.",
  "css-all":
    "The cascade determines which CSS declaration wins when several apply to the same property.",
  "javascript-ten":
    "An event listener runs a function when an event such as a click occurs.",
  "javascript-all":
    "A JavaScript module can export code for other files to import.",
  all: "A web stack combines technologies to build a web application. HTML, CSS and JavaScript form its browser layer.",
  compass:
    "A router forwards packets between networks based on their destination addresses.",
  hourglass:
    "A scheduler decides which task runs next and when it gets processor time.",
  flame:
    "Hot reload applies code changes to a running app while preserving state where possible.",
};
const filters = ["All", "Unlocked", "Locked"] as const;

function Detail({ item, close }: { item: Unlock; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="pu-dialog"
      aria-labelledby="pu-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section>
        <button type="button" aria-label="Close reward" onClick={close}>
          <X size={21} />
        </button>
        <RewardArt id={item.id} />
        <small>
          {item.earned ? "Unlocked" : "Locked"} · {item.current} / {item.target}
        </small>
        <h2 id="pu-title">{item.name}</h2>
        <p>
          <span className="pu-glossary">ICT glossary</span>
          {definitions[item.id]}
        </p>
        <div className="pu-goal">
          {item.goal}
          <progress
            aria-label={item.name}
            max={item.target}
            value={item.current}
          />
        </div>
        {item.earned ? (
          <SaveArtwork item={item} />
        ) : (
          <a className="pu-cta" href={item.href}>
            {item.href === "/courses"
              ? "Explore courses"
              : item.href === "/daily"
                ? "Daily practice"
                : "Go to practice"}{" "}
            <ArrowRight />
          </a>
        )}
      </section>
    </dialog>
  );
}

function Contours() {
  return (
    <svg
      className="pu-contours"
      viewBox="0 0 720 160"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {Array.from({ length: 29 }, (_, i) => (
        <path
          key={i}
          d={`M-10 ${170 - i * 3} C210 ${190 - i * 3} 275 ${15 - i * 3} 394 ${80 + i * 1.6} S575 ${140 - i * 5} 735 ${22 - i * 6}`}
          fill="none"
          stroke={i % 5 === 0 ? "#91fff1" : "#1dcebe"}
          strokeWidth={i % 5 === 0 ? 1.45 : 0.65}
          strokeDasharray={i % 5 === 0 ? "1 5" : undefined}
        />
      ))}
    </svg>
  );
}

export default function ProfileUnlocks({
  data,
  collection = false,
  viewAll,
}: {
  data: ProfileData;
  collection?: boolean;
  viewAll?: () => void;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [selectedId, select] = useState<string | null>(null);
  const { list, earned, closest } = useMemo(
    () => profileUnlocks(data.history, data.xp, data.activity.xpDays),
    [data.history, data.xp, data.activity.xpDays],
  );
  const selected = list.find((a) => a.id === selectedId);
  const shown = collection
    ? list.filter(
        (a) => filter === "All" || a.earned === (filter === "Unlocked"),
      )
    : [
        ...list.filter((a) => a.earned).slice(-4),
        ...list
          .filter((a) => !a.earned && a !== closest)
          .sort((a, b) => b.current / b.target - a.current / a.target),
      ].slice(0, 4);
  return (
    <div className="pu-board">
      {!collection && <ProfileActivity data={data} />}
      <div className="pu-row">
        <h2>
          Rewards{" "}
          <span>
            {earned} / {list.length}
          </span>
        </h2>
        {!collection ? (
          <button className="pu-view" onClick={viewAll}>
            View all <ArrowRight />
          </button>
        ) : (
          <div className="pu-choice">
            {filters.map((name) => (
              <button
                key={name}
                aria-pressed={name === filter}
                onClick={() => setFilter(name)}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>
      {!collection && (
        <button
          type="button"
          className="pu-next"
          onClick={() => (closest ? select(closest.id) : viewAll?.())}
        >
          <Contours />
          <RewardArt id={closest?.id ?? "all"} />
          <span className="pu-next-label">
            <small>{closest ? "Next unlock" : "All rewards unlocked"}</small>
            <b>{closest?.name ?? "Collection complete"}</b>
            <span>{closest?.goal ?? "View your collection"}</span>
          </span>
          {closest && (
            <span className="pu-count">
              {closest.current} / {closest.target}
              <progress
                value={closest.current}
                max={closest.target}
                aria-label={closest.name}
              />
            </span>
          )}
          <ArrowRight size={19} />
        </button>
      )}
      <div className="pu-grid">
        {shown.map((a) => (
          <button
            className="pu-tile"
            key={a.id}
            data-earned={a.earned}
            onClick={() => select(a.id)}
          >
            {a.earned ? (
              <CheckCircle size={19} weight="fill" />
            ) : (
              <LockSimple size={17} weight="fill" />
            )}
            <RewardArt id={a.id} />
            <b>{a.name}</b>
            <small>
              {a.earned
                ? "Unlocked"
                : "Locked · " +
                  a.current +
                  " / " +
                  a.target +
                  (a.id === "xp" ? " XP" : "")}
            </small>
            <progress value={a.current} max={a.target} aria-label={a.name} />
          </button>
        ))}
      </div>
      {!shown.length && (
        <p>
          {filter === "Unlocked"
            ? "Complete a hands-on lesson to unlock Bootloader."
            : "Every reward is unlocked."}
        </p>
      )}
      {selected && <Detail item={selected} close={() => select(null)} />}
    </div>
  );
}
