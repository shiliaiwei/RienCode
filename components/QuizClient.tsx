
"use client";
import { useState } from "react";
import { Badge, Button, LayerCard, Text } from "@cloudflare/kumo";
import { Question } from "@phosphor-icons/react";
import { questions as qs, gradeQuiz } from "@/lib/quiz";
export default function QuizClient(){
 const [pick,setPick]=useState<number[]>(Array(qs.length).fill(-1)); const [done,setDone]=useState(false); const [busy,setBusy]=useState(false); const [notice,setNotice]=useState("");
 const score=gradeQuiz(pick);
 async function check() {
   if (score === null || busy) return;
   setDone(true); setBusy(true); setNotice("");
   try {
     const session = await fetch("/api/auth/session", {cache:"no-store"});
     if (!session.ok) throw Error();
     const owner = (await session.json())?.user?.id;
     if (!owner) { setNotice("Sign in to save your quiz activity."); return; }
     const res = await fetch("/api/progress", {method:"POST", headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"quiz",owner,page:"/quiz",answers:pick})});
     const result = await res.json();
     if (!res.ok || !result.saved || result.score !== score) throw Error();
     setNotice("Quiz activity saved.");
   } catch { setNotice("Quiz checked locally. Activity could not sync."); }
   finally { setBusy(false); }
 }
 return <div className="grid gap-4">{qs.map((x,i)=>(
  <LayerCard key={x.q} className="kumo-double p-6"><div className="grid gap-3">
   <div className="flex items-center gap-2"><Question size={20}/><Text variant="heading">{i+1}. {x.q}</Text></div>
   <div className="flex flex-wrap gap-2">{x.a.map((a,j)=>(
     <Button data-cli="tab" key={a} aria-pressed={pick[i]===j} variant={pick[i]===j?"primary":"secondary"} disabled={busy} onClick={()=>{const n=[...pick];n[i]=j;setPick(n);setDone(false);}}>{a}</Button>))}
   </div>
   {done?<Text variant="secondary">{pick[i]===x.ok?"Correct":"Correct answer: "+x.a[x.ok]}</Text>:null}
  </div></LayerCard>))}
  <div className="flex items-center gap-3"><Button data-cli="primary" variant="primary" disabled={busy || score === null} onClick={() => void check()}>Check quiz</Button>
  {done?<Badge variant="secondary">Score {score} / {qs.length}</Badge>:null}</div>{notice && <p role="status">{notice}</p>}
 </div>;
}
