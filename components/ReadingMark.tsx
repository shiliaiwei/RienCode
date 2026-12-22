"use client";
import { useActiveTime } from "./useActiveTime";
import { useEffect } from "react";
export default function ReadingMark({
  id,
  owner,
}: {
  id: string;
  owner?: string;
}) {
  const { failed } = useActiveTime(id, owner, "read");
  useEffect(() => {
    if (owner) {
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "view", lessonId: id, owner }),
        keepalive: true,
      }).catch(() => {});
    } else {
      try {
        localStorage.setItem("riencode:read:" + id, String(Date.now()));
      } catch {}
    }
  }, [id, owner]);
  return failed ? <small>Hands-on time could not sync.</small> : null;
}
