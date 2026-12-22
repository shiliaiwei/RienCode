"use client";
import { useEffect, useRef, useState } from "react";
import { practiceAddress } from "@/lib/path";
import { type Action } from "@/lib/activity";
import { type Files, type Language } from "@/lib/workspace";
import { celebrate, rewardRequest, unlock } from "./Celebrate";

type Sync = "Loading" | "Editing" | "Saving" | "Saved" | "Local only";
type LocalDraft = { files: Files; time: number; dirty: boolean };
const jsonHeaders = { "Content-Type": "application/json" };

export default function useWorkspace(
  owner: string,
  id: string,
  language: Language,
  index: number,
  initial: Files,
) {
  const storage = "riencode:workspace:" + owner + ":" + id;
  const [files, setFiles] = useState(initial);
  const [steps, setSteps] = useState(0);
  const [claimed, setClaimed] = useState(false);
  const [ready, setReady] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [sync, setSync] = useState<Sync>("Loading");
  const [notice, warn] = useState("");
  const [message, say] = useState("");
  const disposed = useRef(false),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<LocalDraft | null>(null);
  const queue = useRef(Promise.resolve());
  const editingLesson = useRef(false);
  const latest = useRef(initial);
  const announce = (
    label: string,
    earned: number,
    xp: number,
    level: number,
  ) => {
    celebrate();
    say(
      label +
        " · +" +
        earned +
        " XP" +
        (xp % 100 < earned ? " · Level " + level + "!" : ""),
    );
  };
  function cache(draft: LocalDraft) {
    try {
      localStorage.setItem(storage, JSON.stringify(draft));
    } catch {
      warn("Browser storage unavailable.");
    }
  }
  function signIn() {
    location.replace(
      "/login?callbackUrl=" +
        encodeURIComponent(practiceAddress(language, index)),
    );
  }
  async function post(action: Action, files?: Files) {
    const body = JSON.stringify({ lessonId: id, owner, action, files });
    const response = await fetch("/api/progress", {
      method: "POST",
      headers: jsonHeaders,
      body,
      keepalive: new Blob([body]).size < 60000,
    });
    if (response.status === 401) {
      signIn();
      throw Error();
    }
    const data = await response.json();
    if (!response.ok || !data.saved) throw Error();
    return data;
  }
  function record(action: Action) {
    void post(action).catch(() => {
      if (!disposed.current) warn("Activity sync failed.");
    });
  }
  function flush(manual = false) {
    if (timer.current) clearTimeout(timer.current);
    const draft =
      pending.current ??
      (manual
        ? { files: latest.current, time: Date.now(), dirty: true }
        : null);
    if (!draft) return;
    const action = manual ? "check" : editingLesson.current ? "auto" : "draft";
    pending.current = null;
    editingLesson.current = false;
    if (!disposed.current) setSync("Saving");
    // Keep writes ordered. An older reply must never replace a newer edit.
    queue.current = queue.current.then(async () => {
      try {
        const data = await post(action, draft.files);
        if (disposed.current) return;
        const current = latest.current === draft.files;
        if (current) {
          cache({ ...draft, dirty: false });
          setSync("Saved");
          warn("");
        }
        if (action === "draft") return;
        setSteps(data.steps);
        if (data.claimedAt) setClaimed(true);
        if (data.earned > 0)
          announce(
            data.steps === 2 ? "Lesson complete" : "Mission complete",
            data.earned,
            data.xp,
            data.level,
          );
        else if (manual && current)
          say(
            data.reached === 2
              ? "Correct · XP already earned"
              : "Check the current mission or open Hint.",
          );
      } catch {
        if (!disposed.current) {
          setSync("Local only");
          warn("Sync failed. Use Check to retry.");
        }
      }
    });
  }
  function edit(tab: Language, value: string) {
    if (!ready || latest.current[tab] === value) return;
    const next = { ...latest.current, [tab]: value };
    latest.current = next;
    setFiles(next);
    const draft = { files: next, time: Date.now(), dirty: true };
    cache(draft);
    pending.current = draft;
    if (tab === language) editingLesson.current = true;
    setSync("Editing");
    say("");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => flush(), 850);
  }
  useEffect(() => {
    let active = true;
    disposed.current = false;
    async function load() {
      let local: LocalDraft | undefined;
      try {
        local = JSON.parse(localStorage.getItem(storage) || "null");
        if (!local) {
          const old = JSON.parse(
            localStorage.getItem("riencode:html-path:v1:" + owner) || "{}",
          )[id];
          if (old?.code !== undefined)
            local = {
              files: { ...initial, [language]: old.code },
              time: old.time,
              dirty: false,
            };
        }
      } catch {}
      let start = local?.files ?? initial,
        dirty = !!local?.dirty;
      try {
        const response = await fetch(
          "/api/progress?lesson=" + encodeURIComponent(id),
          { cache: "no-store" },
        );
        if (!active) return;
        if (response.status === 401) {
          signIn();
          return;
        }
        const data = await response.json();
        if (!active) return;
        if (!data.saved || data.owner !== owner) throw Error();
        const row = data.progress[0];
        if (row) {
          setSteps(row.steps);
          setClaimed(!!row.claimedAt);
          if (
            !local ||
            !dirty ||
            Date.parse(row.draftAt || row.updatedAt) > local.time
          ) {
            start = row.files ?? {
              ...initial,
              [language]: row.savedCode ?? start[language],
            };
            dirty = false;
          }
        }
        setSync("Saved");
      } catch {
        if (!active) return;
        setSync("Local only");
        warn("Account progress unavailable.");
      }
      latest.current = start;
      setFiles(start);
      setReady(true);
      record("start");
      if (dirty) {
        pending.current = { files: start, time: Date.now(), dirty: true };
        editingLesson.current = true;
        flush();
      }
    }
    void load();
    const leave = () => flush();
    window.addEventListener("pagehide", leave);
    return () => {
      active = false;
      disposed.current = true;
      window.removeEventListener("pagehide", leave);
      flush();
    };
  }, [owner, id]);
  async function claim() {
    unlock();
    setClaiming(true);
    try {
      const data = await rewardRequest({ action: "claim", id });
      setClaimed(true);
      if (data.claimed) announce("Bonus claimed", 5, data.xp, data.level);
      else say("Already claimed");
    } catch {
      say("Could not claim bonus. Try again.");
    } finally {
      setClaiming(false);
    }
  }
  return {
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
    check: () => {
      unlock();
      flush(true);
    },
  };
}
