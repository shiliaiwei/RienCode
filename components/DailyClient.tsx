"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, LayerCard, Text } from "@cloudflare/kumo";
import { CalendarCheck, CheckCircle } from "@phosphor-icons/react";

export default function DailyClient() {
  const [code, setCode] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  useEffect(() => {
    let active = true;
    fetch("/api/daily", {cache:"no-store"}).then(async r => {
      if (r.status === 401) { if (active) setSignedOut(true); return; }
      if (!r.ok) return;
      const data = await r.json();
      if (active && data.completed) { setDone(true); setMsg("Already completed today. Streak: " + data.streak); }
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  async function complete() {
    if (busy || done || signedOut) return;
    setBusy(true);
    try {
      const r = await fetch("/api/daily", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.saved) {
        setDone(true);
        setMsg(data.already ? "Already completed today." : "Daily practice complete. +5 XP. Streak: " + data.streak);
      } else setMsg(r.status === 401 ? "Sign in to save daily practice." : data.message || "Could not save. Try again.");
    } catch { setMsg("Connection lost. Your code is still here."); }
    finally { setBusy(false); }
  }
  return <LayerCard className="kumo-double p-6"><div className="grid gap-4">
    <div className="flex items-center gap-2"><CalendarCheck size={20}/><Text variant="heading" size="lg">Today · +5 XP</Text></div>
    <Text variant="secondary">Write an HTML heading and a paragraph about your goal.</Text>
    <textarea className="min-h-40 w-full rounded-lg border border-current bg-transparent p-3 font-mono" aria-label="Daily HTML code" placeholder="<!-- Write your HTML here -->" value={code} maxLength={15000} spellCheck={false} onChange={e => setCode(e.target.value)} />
    <Button variant="primary" disabled={busy || done || signedOut || !code.trim()} onClick={complete}><CheckCircle size={16}/>{busy ? "Checking…" : done ? "Complete" : "Check code"}</Button>
    {signedOut && <Link href="/login?callbackUrl=%2Fdaily">Sign in to save daily practice</Link>}
    {msg && <p role="status">{msg}</p>}
  </div></LayerCard>;
}
