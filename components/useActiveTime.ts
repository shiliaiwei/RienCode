"use client";
import { useEffect, useState } from "react";

// Record elapsed seconds only. Never retain keys, cursor position or clicks.
export function useActiveTime(
  id: string,
  owner: string | undefined,
  mode: "read" | "practice" | "site",
) {
  const [elapsed, setElapsed] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!owner) return;
    let last = performance.now(),
      input = last,
      active = !document.hidden && document.hasFocus(),
      total = 0,
      sent = 0,
      disposed = false;
    setElapsed(0);
    function send() {
      const seconds = Math.min(30, Math.floor(total / 1000) - sent);
      if (seconds <= 0) return;
      sent += seconds;
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          ...(mode === "site" ? { visitId: id } : { lessonId: id }),
          owner,
          action: "time",
          mode,
          seconds,
        }),
      })
        .then(async (res) => {
          const saved = res.ok && (await res.json()).saved;
          if (!disposed) setFailed(!saved);
        })
        .catch(() => {
          if (!disposed) setFailed(true);
        });
    }
    function tick() {
      const now = performance.now();
      if (active && now - last < 5000)
        total += Math.max(0, Math.min(now, input + 60000) - last);
      last = now;
      if (!disposed) setElapsed(Math.floor(total / 1000));
      if (total / 1000 - sent >= 15) send();
    }
    function interact() {
      tick();
      input = performance.now();
      active = !document.hidden && document.hasFocus();
    }
    function pause() {
      tick();
      active = false;
      send();
    }
    function visibility() {
      if (document.hidden) pause();
      else interact();
    }
    const timer = window.setInterval(tick, 1000);
    const events = [
      "focus",
      "pageshow",
      "keydown",
      "pointerdown",
      "touchstart",
      "wheel",
      "scroll",
    ];
    events.forEach((event) =>
      window.addEventListener(event, interact, { passive: true }),
    );
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", pause);
    window.addEventListener("pagehide", pause);
    return () => {
      disposed = true;
      clearInterval(timer);
      pause();
      events.forEach((event) => window.removeEventListener(event, interact));
      window.removeEventListener("blur", pause);
      window.removeEventListener("pagehide", pause);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [id, owner, mode]);
  return { elapsed, failed };
}
