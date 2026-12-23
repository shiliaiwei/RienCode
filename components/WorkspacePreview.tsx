"use client";
import {
  useEffect,
  useCallback,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import {
  DeviceMobile,
  Monitor,
  ArrowsOutSimple,
  ArrowsInSimple,
  ArrowsHorizontal,
  ArrowClockwise,
} from "@phosphor-icons/react";
import { makePreview, type Files, type Language } from "@/lib/workspace";
import type { Action } from "@/lib/activity";

type RecordAction = (name: Action) => void;
const devices = [
  ["fit", "Fit to panel", ArrowsHorizontal, 0],
  ["desktop", "Desktop 1280px", Monitor, 1280],
  ["mobile", "Phone 390px", DeviceMobile, 390],
] as const;

function Preview({
  files,
  language,
  runJS,
  expanded,
  toggle,
  record,
}: {
  files: Files;
  language: Language;
  runJS: boolean;
  expanded: boolean;
  toggle: () => void;
  record: RecordAction;
}) {
  const [source, setSource] = useState({ live: false, markup: "" });
  const [version, reload] = useState(0);
  const [target, setTarget] = useState(0);
  const [panel, setPanel] = useState({ width: 0, height: 0 });
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new ResizeObserver(([e]) =>
      setPanel({
        width: Math.floor(e.contentRect.width),
        height: Math.floor(e.contentRect.height),
      }),
    );
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const timer = setTimeout(
      () =>
        setSource({ live: runJS, markup: makePreview(files, language, runJS) }),
      runJS ? 420 : 120,
    );
    return () => clearTimeout(timer);
  }, [files, language, runJS]);
  const width = target || panel.width;
  const scale = Math.min(1, panel.width / (width || 1)) || 1;
  const height = Math.floor(panel.height / scale);
  return (
    <section className="ws-preview" aria-label="Preview">
      <div className="ws-tools">
        <strong>
          <i className="ws-live" />
          Preview
        </strong>
        <div className="ws-devices">
          {devices.map(([name, label, Icon, size]) => (
            <button
              key={name}
              aria-label={label}
              title={label}
              aria-pressed={target === size}
              onClick={() => {
                setTarget(size);
                record(name);
              }}
            >
              <Icon size={18} />
            </button>
          ))}
        </div>
        <button
          aria-label="Refresh preview"
          title="Refresh preview"
          onClick={() => {
            reload((v) => v + 1);
            record("reload");
          }}
        >
          <ArrowClockwise size={17} />
        </button>
        <button
          aria-label={expanded ? "Restore editor" : "Expand preview"}
          title={expanded ? "Restore editor" : "Expand preview"}
          onClick={toggle}
        >
          {expanded ? (
            <ArrowsInSimple size={18} />
          ) : (
            <ArrowsOutSimple size={18} />
          )}
        </button>
      </div>
      <div className="ws-frame" ref={stage}>
        <iframe
          key={version + ":" + runJS}
          title="Practice result"
          sandbox={runJS ? "allow-scripts" : ""}
          referrerPolicy="no-referrer"
          srcDoc={source.live === runJS ? source.markup : ""}
          style={{
            width: width + "px",
            height: height + "px",
            left: (panel.width - width * scale) / 2 + "px",
            transform: "scale(" + scale + ")",
          }}
        />
      </div>
      <div className="ws-bar">
        <span>
          {target === 1280
            ? "Desktop"
            : target === 390
              ? "Mobile"
              : "Responsive"}
        </span>
        <span>
          {width} × {height} px
          {scale < 1 ? " · " + Math.round(scale * 100) + "%" : ""}
        </span>
      </div>
    </section>
  );
}
export default function WorkspacePreview({
  children,
  files,
  language,
  runJS,
  record,
}: {
  children: ReactNode;
  files: Files;
  language: Language;
  runJS: boolean;
  record: RecordAction;
}) {
  const [stacked, setStacked] = useState(false),
    [ratio, setRatio] = useState(52);
  const [expanded, setExpanded] = useState(false);
  const split = useRef<HTMLDivElement>(null);
  // Keep the editor and device controls reachable even on narrow split screens.
  const limits = useCallback(() => {
    const rect = split.current?.getBoundingClientRect();
    if (!rect) return [28, 72];
    const range = stacked ? rect.height : rect.width;
    const min = stacked ? 160 : 290;
    const lower = Math.min(49, Math.max(28, Math.ceil((100 * min) / range)));
    return [lower, 100 - lower];
  }, [stacked]);
  const move = (value: number) => {
    const [lower, upper] = limits();
    setRatio(Math.max(lower, Math.min(upper, Math.round(value))));
  };
  useEffect(() => {
    const media = matchMedia("(max-width: 780px)");
    const update = () => setStacked(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const [lo, hi] = limits();
      setRatio((current) => Math.max(lo, Math.min(hi, current)));
    });
    observer.observe(split.current!);
    return () => observer.disconnect();
  }, [limits]);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && expanded) {
        setExpanded(false);
        record("restore");
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [expanded, record]);
  return (
    <div
      className={"ws-split" + (expanded ? " is-expanded" : "")}
      ref={split}
      style={{ "--split": ratio + "%" } as CSSProperties}
    >
      <section className="ws-editor" aria-label="Source editor">
        {children}
      </section>
      <div
        className="ws-divider"
        role="separator"
        tabIndex={0}
        title="Drag or use arrow keys to resize. Double-click to reset."
        aria-label="Resize preview"
        aria-orientation={stacked ? "horizontal" : "vertical"}
        aria-valuemin={28}
        aria-valuemax={72}
        aria-valuenow={ratio}
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const area = split.current!.getBoundingClientRect();
          move(
            100 *
              (stacked
                ? (e.clientY - area.top) / area.height
                : (e.clientX - area.left) / area.width),
          );
        }}
        onPointerUp={(e) => {
          e.currentTarget.releasePointerCapture(e.pointerId);
          record("resize");
        }}
        onDoubleClick={() => {
          move(52);
          record("resize");
        }}
        onKeyDown={(e) => {
          const value: Record<string, number> = {
            Home: 28,
            End: 72,
            ArrowRight: ratio + 4,
            ArrowUp: ratio - 4,
            ArrowLeft: ratio - 4,
            ArrowDown: ratio + 4,
            Enter: 52,
          };
          if (Object.hasOwn(value, e.key)) {
            e.preventDefault();
            move(value[e.key]);
            if (!e.repeat) record("resize");
          }
        }}
      >
        <span />
      </div>
      <Preview
        files={files}
        language={language}
        runJS={runJS}
        record={record}
        expanded={expanded}
        toggle={() => {
          setExpanded(!expanded);
          record(expanded ? "restore" : "expand");
        }}
      />
    </div>
  );
}
