"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const DailyHero = dynamic(() => import("./DailyHero"), {
  ssr: false,
  loading: () => <span role="status">Loading LiDAR…</span>,
});

export default function DailyPreview({ network }: { network: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="rc-daily-preview rc-width" aria-label="Daily LiDAR">
      <button
        data-cli="action"
        type="button"
        aria-expanded={open}
        aria-controls="daily-scene"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close LiDAR" : "Daily LiDAR"}
      </button>
      <div id="daily-scene" hidden={!open}>
        {open && <DailyHero initial={network} />}
      </div>
    </section>
  );
}
