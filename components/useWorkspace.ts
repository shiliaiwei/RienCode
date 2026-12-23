"use client";
import { useEffect, useRef, useState } from "react";
import { practiceAddress } from "@/lib/path";
import { type Action } from "@/lib/activity";
import { type Files, type Language } from "@/lib/workspace";
import { celebrate } from "./Celebrate";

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
  const [attempts, setAttempts] = useState(0);
  const [xpEarned, setXP] = useState(0);
  const [reward, setReward] = useState(0);
  const [ready, setReady] = useState(false);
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
    celebrate(label === "Lesson complete");
    if (label === "Lesson complete") setReward(earned);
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
    if (disposed.current) return;
    setReady(false);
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
  function flush() {
    if (timer.current) clearTimeout(timer.current);
    const draft = pending.current;
    if (!draft) return;
    const action = editingLesson.current ? "auto" : "draft";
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
        setAttempts(data.attempts);
        setXP(data.xpEarned);
        if (data.earned > 0)
          announce(
            data.steps === 2 ? "Lesson complete" : "Mission complete",
            data.earned,
            data.xp,
            data.level,
          );
        else if (current && data.steps < 2)
          say("Saved · Keep working on mission " + (data.steps + 1));
      } catch {
        if (!disposed.current && latest.current === draft.files) {
          pending.current = draft;
          editingLesson.current = action === "auto";
          setSync("Local only");
          warn("Changes saved locally. Sync failed.");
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
        if (data.saved && data.owner !== owner) {
          signIn();
          return;
        }
        if (!data.saved) throw Error();
        const row = data.progress[0];
        if (row) {
          setSteps(row.steps);
          setAttempts(row.attempts);
          setXP(row.xpEarned);
          if (
            !local ||
            !dirty ||
            (row.draftAt && Date.parse(row.draftAt) > local.time)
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
    // A different tab may have ended or switched the session. Do not keep
    // showing the earlier learner's local draft after returning to this tab.
    async function verifySession() {
      if (document.hidden || !active) return;
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
        });
        if (!response.ok) return;
        const session = await response.json();
        if (active && session?.user?.id !== owner) signIn();
      } catch {
        // Preserve the local draft during an offline interruption.
      }
    }
    window.addEventListener("pageshow", verifySession);
    document.addEventListener("visibilitychange", verifySession);
    const leave = () => flush();
    window.addEventListener("pagehide", leave);
    window.addEventListener("online", leave);
    return () => {
      active = false;
      disposed.current = true;
      window.removeEventListener("pageshow", verifySession);
      document.removeEventListener("visibilitychange", verifySession);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("online", leave);
      flush();
    };
  }, [owner, id]);
  return {
    files,
    edit,
    ready,
    sync,
    steps,
    attempts,
    xpEarned,
    reward,
    notice,
    message,
    record,
    retry: flush,
  };
}
