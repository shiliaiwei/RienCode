"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "@phosphor-icons/react";
import type { Unlock } from "@/lib/unlocks";
import { filterCollection, type CollectionFilter } from "@/lib/collection";
import type { ProfileData } from "./ProfileClient";
import CollectionItems, { PersonalRecords } from "./AchievementSystem";
import { RewardArt, SaveArtwork } from "./RewardArt";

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
const filters = ["Unlocked", "Locked", "All"] as const;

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

export default function ProfileUnlocks({ data }: { data: ProfileData }) {
  const [filter, setFilter] = useState<CollectionFilter>("Unlocked");
  const [selectedId, select] = useState<string | null>(null);
  const items = filterCollection(data.collection, filter);
  const selected = items.rewards.find((r) => r.id === selectedId);
  const closest = items.rewards
    .filter((r) => !r.earned)
    .sort((a, b) => b.current / b.target - a.current / a.target)[0];
  const count = Object.values(items).reduce(
    (sum, group) => sum + group.length,
    0,
  );
  return (
    <div className="pu-board">
      <div className="pu-row">
        <h2>
          Collection <span aria-live="polite">{count}</span>
        </h2>
        <div className="pu-choice" role="group" aria-label="Filter collection">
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
      </div>
      {closest && (
        <button
          type="button"
          className="pu-next"
          onClick={() => select(closest.id)}
        >
          <Contours />
          <RewardArt id={closest.id} />
          <span className="pu-next-label">
            <small>Next unlock</small>
            <b>{closest.name}</b>
            <span>{closest.goal}</span>
          </span>
          <span className="pu-count">
            {closest.current} / {closest.target}
            <progress
              value={closest.current}
              max={closest.target}
              aria-label={closest.name}
            />
          </span>
          <ArrowRight size={19} />
        </button>
      )}
      {count > 0 ? (
        <CollectionItems items={items} onSelect={select} />
      ) : (
        <p>
          {filter === "Locked"
            ? "Every reward is unlocked."
            : "No rewards yet."}
        </p>
      )}
      {selected && <Detail item={selected} close={() => select(null)} />}
      <PersonalRecords
        metrics={{
          level: data.level,
          xp: data.xp,
          streak: data.streak,
          lessons: data.lessonsDone,
        }}
      />
    </div>
  );
}
