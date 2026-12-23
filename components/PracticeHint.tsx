"use client";
import { useEffect, useRef, useState } from "react";
import { Lightbulb, X } from "@phosphor-icons/react";

type Quota = {
  unlimited: boolean;
  remaining: number | null;
  resetsAt: number;
  verificationFailed: boolean;
};
type Hint = { tip: string; snippet: string };
export default function PracticeHint({
  id,
  owner,
  steps,
}: {
  id: string;
  owner: string;
  steps: number;
}) {
  const [quota, setQuota] = useState<Quota>();
  const [busy, setBusy] = useState(false),
    [open, show] = useState(false);
  const [hint, setHint] = useState<Hint>(),
    [error, warn] = useState("");
  const [day, advance] = useState(0);
  const generation = useRef(0);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const requestGeneration = generation;
    async function refresh() {
      const n = ++generation.current;
      try {
        const r = await fetch("/api/hints", { cache: "no-store" });
        if (!r.ok) throw Error();
        const data = await r.json();
        if (n === generation.current) setQuota(data);
      } catch {
        /* Opening a hint always rechecks the limit on the server. */
      }
    }
    void refresh();
    window.addEventListener("focus", refresh);
    return () => {
      requestGeneration.current++;
      window.removeEventListener("focus", refresh);
    };
  }, [owner, day]);
  useEffect(() => {
    if (!quota) return;
    const timer = setTimeout(
      () => {
        setQuota(undefined);
        show(false);
        advance((d) => d + 1);
      },
      Math.max(500, quota.resetsAt - Date.now() + 250),
    );
    return () => clearTimeout(timer);
  }, [quota]);
  useEffect(() => {
    show(false);
    setHint(undefined);
    warn("");
  }, [steps]);
  useEffect(() => {
    if (!open) return;
    function close(e: PointerEvent) {
      if (!panel.current?.contains(e.target as Node)) show(false);
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        show(false);
        trigger.current?.focus();
      }
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);
  async function request() {
    if (open) {
      show(false);
      return;
    }
    if (busy) return;
    show(true);
    warn("");
    setHint(undefined);
    setBusy(true);
    generation.current++;
    try {
      const r = await fetch("/api/hints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner, lessonId: id }),
      });
      const data = await r.json();
      if (!r.ok && r.status !== 429) throw Error();
      generation.current++;
      setQuota(data);
      if (r.ok) setHint(data.hint);
    } catch {
      warn("Hint unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  const label = quota?.unlimited
    ? "Unlimited"
    : quota
      ? quota.remaining + " left"
      : "";
  return (
    <div className="ws-hint-wrap" ref={panel}>
      <button
        className="ws-secondary"
        ref={trigger}
        onClick={request}
        disabled={busy}
        aria-expanded={open}
        aria-label={"Hint " + label}
        title="Open one hint"
      >
        <Lightbulb size={18} /> Hint{" "}
        <span>{quota?.unlimited ? "∞" : (quota?.remaining ?? "…")}</span>
      </button>
      {open && (
        <aside
          className="ws-hint"
          aria-label="Mission hint"
          role="status"
          onCopy={(e) => e.preventDefault()}
        >
          <button
            aria-label="Close hint"
            onClick={() => {
              show(false);
              trigger.current?.focus();
            }}
          >
            <X size={16} />
          </button>
          <strong>
            {busy
              ? "Opening hint…"
              : error
                ? "Try again"
                : hint
                  ? "Mission " + (steps + 1) + " hint"
                  : "Daily limit reached"}
          </strong>
          {error && <p>{error}</p>}
          {!busy && hint && (
            <>
              <p>{hint.tip}</p>
              {hint.snippet && <pre>{hint.snippet}</pre>}
            </>
          )}
          {quota && !busy && (
            <small>
              {quota.unlimited
                ? "GitHub Pro · Unlimited hints"
                : label + " today · Resets at midnight in Cambodia"}
            </small>
          )}
          {quota?.verificationFailed && (
            <small>
              GitHub Pro could not be verified. The daily limit applies.
            </small>
          )}
        </aside>
      )}
    </div>
  );
}
