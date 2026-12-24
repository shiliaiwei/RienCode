"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { pageNames } from "@/lib/activity";
import { useActiveTime } from "./useActiveTime";

// Lesson readers and workspaces have their own timers and are excluded here.
function Visit({ page }: { page: string }) {
  const [session, setSession] = useState<{ id: string; owner: string }>();
  useActiveTime(session?.id ?? "", session?.owner, "site");
  useEffect(() => {
    let active = true;
    async function open() {
      const response = await fetch("/api/auth/session", { cache: "no-store" });
      if (!response.ok) return;
      const owner = (await response.json())?.user?.id;
      if (!active || !owner) return;
      const visit = await record("visit", owner);
      if (active && visit.saved) setSession({ id: visit.visitId, owner });
    }
    async function record(action: string, owner: string) {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, owner, page }),
      });
      return response.json();
    }
    // Analytics must never compete with first paint / LCP.
    let idle = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!session) {
      const run = () => void open().catch(() => {});
      if ("requestIdleCallback" in window)
        idle = window.requestIdleCallback(run, { timeout: 4000 });
      else timer = globalThis.setTimeout(run, 2000);
    }
    return () => {
      active = false;
      if (idle) window.cancelIdleCallback(idle);
      if (timer) clearTimeout(timer);
    };
  }, [page, session]);
  return null;
}

export default function PageActivity() {
  const path = usePathname();
  return Object.hasOwn(pageNames, path) ? (
    <Visit key={path} page={path} />
  ) : null;
}
