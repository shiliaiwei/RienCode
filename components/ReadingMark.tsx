"use client";
import { useActiveTime } from "./useActiveTime";
import { useEffect, useState } from "react";
export default function ReadingMark({
  id,
  track,
  owner,
}: {
  id: string;
  track: string;
  owner?: string;
}) {
  const [unsaved, setUnsaved] = useState(false);
  const { failed } = useActiveTime(id, owner, "read");
  useEffect(() => {
    if (owner) {
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "view", lessonId: id, owner }),
        keepalive: true,
      })
        .then((response) => {
          if (!response.ok) setUnsaved(true);
        })
        .catch(() => setUnsaved(true));
    } else {
      try {
        document.cookie =
          "rc-reading-" +
          track +
          "=" +
          encodeURIComponent(id) +
          "; Path=/; SameSite=Lax; Max-Age=31536000";
        localStorage.setItem("riencode:read:" + id, String(Date.now()));
      } catch {
        setUnsaved(true);
      }
    }
  }, [id, owner, track]);
  return failed || unsaved ? (
    <small role="status">Reading history could not sync.</small>
  ) : null;
}
