"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {address,practiceAddress,lessonIndex,tracks,catalog} from "@/lib/path";
const lessons=lessonIndex();
type Row={lessonId:string;updatedAt:string;completed:boolean;startedAt:string|null;views:number;attempts:number;runs:number;hints:number;xpEarned:number};
export default function MyLearning(){
 const [rows,set]=useState<Row[]>([]),[msg,status]=useState("Loading progress…");
 useEffect(()=>{
 async function load(){
 try{const res=await fetch("/api/progress",{cache:"no-store"});
 const data=await res.json();
 if(!data.saved)throw Error();
 set(data.progress.filter((r:Row)=>lessons.has(r.lessonId)));status("")
 }catch{status("Account progress is unavailable.")}
 }
 load();window.addEventListener("focus",load);return()=>window.removeEventListener("focus",load)
 },[]);
 const done=rows.filter(r=>r.completed);
 const next=rows.find(r=>!r.completed&&r.startedAt)??rows.find(r=>!r.completed);
 const target=next&&lessons.get(next.lessonId);
 return <div className="grid gap-5">
 <div className="flex flex-wrap items-center justify-between gap-3">
 <h1 className="text-2xl font-semibold">My learning</h1>
 {target&&<Link className="underline" href={(next.startedAt?practiceAddress:address)(target.track.key,target.index)}>Resume {target.track.name} · {target.drill.title}</Link>}</div>
 {msg?<p>{msg}</p>:<>
 <p>{done.length} lessons completed · {done.reduce((sum,r)=>sum+r.xpEarned,0)} XP · {rows.reduce((sum,r)=>sum+r.attempts,0)} attempts</p>
 <div className="grid gap-4 md:grid-cols-3">{tracks.map(t=>{
 const count=done.filter(r=>r.lessonId.startsWith(t.key+"-")).length,total=catalog(t.key).length;
 return <Link key={t.key} href={"/courses/"+t.key} className="kumo-double grid gap-3 rounded-xl bg-kumo-base p-5"><strong>{t.name}</strong><progress className="w-full" value={count} max={total} aria-label={t.name}/><span>{count} of {total} completed</span></Link>
 })}</div>
 {rows.length>0&&<details open><summary className="cursor-pointer py-3 font-semibold">Lesson history</summary>
 <div className="grid max-h-96 overflow-auto">{rows.map(r=>{
 const l=lessons.get(r.lessonId)!;
 return <Link key={r.lessonId} href={(r.startedAt?practiceAddress:address)(l.track.key,l.index)} className="grid gap-1 border-t border-kumo-line py-3">
 <strong>{l.track.name} · {l.drill.title}</strong>
 <span>{r.completed?"Completed":r.startedAt?"In progress":"Viewed"} · {new Date(r.updatedAt).toLocaleString()} · {r.xpEarned} XP</span>
 <span className="text-sm">{r.views} views · {r.attempts} checks · {r.hints} hints · {r.runs} runs</span></Link>
 })}</div></details>}</>}
 </div>
}
