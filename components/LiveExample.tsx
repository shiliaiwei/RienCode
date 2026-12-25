"use client";
import { useEffect, useMemo, useState } from "react";
import { tokenize } from "@/lib/example-tokens";
import type { Track } from "@/lib/path";
import { ArrowCounterClockwise, Code } from "@phosphor-icons/react/dist/ssr";
import { filenames } from "@/lib/workspace";

export default function LiveExample({
  language,
  sample,
}: {
  language: Track["key"];
  sample: string;
}) {
  const lines = useMemo(() => tokenize(language, sample), [language, sample]);
  const [end, setEnd] = useState(sample.length);
  const [play, setPlay] = useState(0);
  useEffect(() => {
    if (!play && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame: number;
    const tick = (time: number) => {
      const count = Math.min(
        sample.length,
        Math.ceil((time - start) / Math.min(42, 3500 / sample.length)),
      );
      setEnd(count);
      if (count < sample.length) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [sample, play]);
  return (
    <>
      <div className="rc-file">
        <Code size={19} />
        {filenames[language]}
        <button onClick={() => setPlay((n) => n + 1)}>
          <ArrowCounterClockwise size={16} /> Replay
        </button>
      </div>
      <pre className="live-code">
        <code aria-label={sample}>
          {lines.map((line, i) => (
            <span key={i} className="theory-line" aria-hidden>
              {line.map(({ start, value, classes }) => {
                const visible = Math.max(0, end - start);
                return (
                  <span key={start} className={classes}>
                    {value.slice(0, visible)}
                    {visible < value.length && (
                      <span style={{ visibility: "hidden" }}>
                        {value.slice(visible)}
                      </span>
                    )}
                  </span>
                );
              })}
            </span>
          ))}
        </code>
      </pre>
    </>
  );
}
