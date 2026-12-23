"use client";
import { useEffect, useRef, useState } from "react";
import { practiceAddress } from "@/lib/path";
import { type Action } from "@/lib/activity";
import { type Files, type Language } from "@/lib/workspace";
import { celebrate } from "./Celebrate";

type Sync = "Loading" | "Editing" | "Saving" | "Saved" | "Local only";
type LocalDraft = { files: Files; time: number; dirty: boolean; revision?: number };
function validDraft(value: unknown): value is LocalDraft {
  if (!value || typeof value !== "object") return false;
  const draft = value as LocalDraft;
  return typeof draft.dirty === "boolean" && Number.isFinite(draft.time) &&
    !!draft.files && (["html", "css", "javascript"] as const).every(k =>
      typeof draft.files[k] === "string" && draft.files[k].length <= 15000 && !draft.files[k].includes("\0"));
}
class DraftConflict extends Error {}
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
  const [reward, setReward] = useState<{ xp: number; total: number; level: number; levelUp: boolean; complete: boolean; at: number } | null>(null);
  const [conflict, setConflict] = useState(false);
  const currentRevision = useRef<number | null>(null), conflicted = useRef(false), storageAvailable = useRef(true), resolving = useRef(false);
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
    const levelUp = Math.floor(xp / 100) > Math.floor((xp - earned) / 100);
    setReward({ xp: earned, total: xp, level, levelUp, complete: label === "Lesson complete", at: Date.now() });
    say(
      label +
        " · +" +
        earned +
        " XP" +
        (levelUp ? " · Level " + level + "!" : ""),
    );
  };
  function cache(draft: LocalDraft) {
    try {
      if (draft.dirty) sessionStorage.setItem(storage, JSON.stringify({ ...draft, revision: currentRevision.current ?? draft.revision }));
      else sessionStorage.removeItem(storage);
      storageAvailable.current = true;
    } catch {
      storageAvailable.current = false;
      if (!disposed.current) warn("Browser storage unavailable. Keep this tab open.");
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
    const body = JSON.stringify({ lessonId: id, owner, action, files,
      ...(files ? { draftRevision: currentRevision.current } : {}) });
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
    if (response.status === 409 && data.conflict) throw new DraftConflict();
    if (!response.ok || !data.saved) throw Error();
    return data;
  }
  function record(action: Action) {
    void post(action).catch(() => {
      if (!disposed.current) warn("Activity sync failed.");
    });
  }
  function markConflict() {
    conflicted.current = true;
    if (!disposed.current) {
      setConflict(true);
      setSync("Local only");
      warn("Another saved version may exist. Choose which draft to keep.");
    }
    pending.current = { files: latest.current, time: Date.now(), dirty: true };
    cache(pending.current);
  }
  function flush() {
    if (timer.current) clearTimeout(timer.current);
    const draft = pending.current;
    if (!draft || conflicted.current) return;
    if (currentRevision.current === null) { markConflict(); return; }
    const action = editingLesson.current ? "auto" : "draft";
    pending.current = null;
    editingLesson.current = false;
    if (!disposed.current) setSync("Saving");
    // Keep writes ordered. An older reply must never replace a newer edit.
    queue.current = queue.current.then(async () => {
      try {
        if (conflicted.current) return;
        const data = await post(action, draft.files);
        if (!Number.isSafeInteger(data.draftRevision)) throw Error("Unknown saved revision");
        currentRevision.current = data.draftRevision;
        const current = latest.current === draft.files;
        if (disposed.current) {
          if (current) cache({ ...draft, dirty: false });
          return;
        }
        if (current) {
          cache({ ...draft, dirty: false });
          setSync("Saved");
          warn("");
        } else if (pending.current) cache(pending.current);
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
      } catch (error) {
        if (error instanceof DraftConflict) { markConflict(); return; }
        if (!disposed.current && latest.current === draft.files) {
          pending.current = draft;
          editingLesson.current = action === "auto";
          setSync("Local only");
          warn(storageAvailable.current ? "Changes saved locally. Sync failed." : "Changes are in this tab only. Sync failed.");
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
    if (!conflicted.current) timer.current = setTimeout(() => flush(), 850);
  }
  useEffect(() => {
    let active = true;
    disposed.current = false;
    async function load() {
      let local: LocalDraft | undefined;
      try {
        const tabDraft = sessionStorage.getItem(storage);
        const oldDraft = tabDraft ? null : localStorage.getItem(storage);
        const raw = JSON.parse(tabDraft || oldDraft || "null");
        if (oldDraft && validDraft(raw)) {
          // Move old account-scoped cache out of shared browser storage.
          if (raw.dirty) sessionStorage.setItem(storage, oldDraft);
          localStorage.removeItem(storage);
        }
        local = validDraft(raw) && raw.dirty ? raw : undefined;
        if (!local) {
          const legacyKey = "riencode:html-path:v1:" + owner;
          const legacy = JSON.parse(localStorage.getItem(legacyKey) || "{}");
          const old = legacy[id];
          if (typeof old?.code === "string" && old.code.length <= 15000 && !old.code.includes("\0")) {
            local = {
              files: { ...initial, [language]: old.code },
              time: Number.isFinite(old.time) ? old.time : 0,
              dirty: true,
            };
            sessionStorage.setItem(storage, JSON.stringify(local));
            delete legacy[id];
            localStorage.setItem(legacyKey, JSON.stringify(legacy));
          }
        }
      } catch {}
      let start = local?.files ?? initial,
        dirty = !!local?.dirty, needsChoice = false;
      currentRevision.current = Number.isSafeInteger(local?.revision) ? local!.revision! : null;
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
        const remoteRevision = row?.draftRevision ?? 0;
        if (row) {
          setSteps(row.steps);
          setAttempts(row.attempts);
          setXP(row.xpEarned);
        }
        if (dirty && (local?.revision !== remoteRevision && (remoteRevision !== 0 || !!row?.draftAt))) {
          needsChoice = true;
        } else {
          currentRevision.current = remoteRevision;
          if (!dirty && row) start = row.files ?? { ...initial, [language]: row.savedCode ?? initial[language] };
          if (!dirty) cache({ files: start, time: Date.now(), dirty: false });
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
        if (needsChoice || currentRevision.current === null) markConflict();
        else flush();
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
  // Key the synchronization lifecycle to this owner and lesson. The editor
  // remounts when either changes; adding changing closures would re-load drafts.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner, id]);
  useEffect(() => {
    if (sync === "Saved" || sync === "Loading") return;
    const warnClose = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warnClose);
    return () => window.removeEventListener("beforeunload", warnClose);
  }, [sync]);
  async function resolveConflict(keepMine: boolean) {
    if (disposed.current || !conflicted.current || resolving.current) return;
    resolving.current = true;
    try {
      await queue.current;
      const response = await fetch("/api/progress?lesson=" + encodeURIComponent(id), { cache: "no-store" });
      if (response.status === 401) { signIn(); return; }
      const data = await response.json();
      if (!response.ok || !data.saved || data.owner !== owner) throw Error();
      const row = data.progress[0];
      currentRevision.current = row?.draftRevision ?? 0;
      if (row) { setSteps(row.steps); setAttempts(row.attempts); setXP(row.xpEarned); }
      conflicted.current = false; setConflict(false); warn("");
      if (keepMine) {
        pending.current = { files: latest.current, time: Date.now(), dirty: true };
        editingLesson.current = true;
        cache(pending.current);
        flush();
      } else {
        const restored = row?.files ?? { ...initial, [language]: row?.savedCode ?? initial[language] };
        pending.current = null; editingLesson.current = false; latest.current = restored;
        setFiles(restored); cache({ files: restored, time: Date.now(), dirty: false }); setSync("Saved");
      }
    } catch { warn("Could not load the saved version. Your draft is still here."); }
    finally { resolving.current = false; }
  }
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
    conflict, resolveConflict,
  };
}
