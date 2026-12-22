"use client";
import {useEffect,useState,useRef} from "react";
import Link from "next/link";
import {address,practiceAddress,lessonId,type Track,type Drill} from "@/lib/path";
import {foundations} from "@/lib/foundations";
type Entry={code:string;time:number;done:boolean;tries:number};
function frame(key:string,code:string){
 const policy='<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; script-src &#39;unsafe-inline&#39;; style-src &#39;unsafe-inline&#39;; img-src data:; form-action &#39;none&#39;">';
 const base='<style>body{padding:16px;font:16px/1.5 system-ui;color:#172536;overflow-wrap:anywhere}td,th{border:1px solid silver}pre{white-space:pre-wrap}</style>';
 if(key==="css")return policy+base+'<style>@keyframes fade{from{opacity:.3}to{opacity:1}}.trail{background:#c7f8e6;padding:14px;position:relative}.tile{background:#92cce4;padding:6px;margin:3px}'+code+'</style><div class="trail">Trail map<div class="tile">River</div><div class="tile">Forest</div></div>';
 if(key==="html")return policy+base+code;
 const log='<p id="map">Trail map</p><script>console.log=(...args)=>{const pre=document.createElement("pre");pre.textContent=args.map(x=>typeof x==="object"?JSON.stringify(x):String(x)).join(" ");document.body.append(pre)};window.onerror=message=>console.log(message);<\/script>';
 return policy+base+log+"<script>"+code.replace(/<\/script/ig,"<\\/script")+"<\/script>";
}
export default function Practice({track,drill,index,total,owner}:{track:Track;drill:Drill;index:number;total:number;owner:string}){
 const key=track.key,id=lessonId(key,index),storage="riencode:html-path:v1:"+owner;
 const custom=foundations.find(r=>"html-valley-"+r[0]===id);
 const example=drill.example;
 const blank=drill.term||example.match(key==="html"?/[a-zA-Z]+/:/\b(?:let|const|function|class|async|if|for|try|document|console|setTimeout|Promise)\b/)?.[0]||example.split(" ")[0];
 const starter=custom?.[7]??example.replace(blank,"___");
 const [entry,set]=useState<Entry>({code:starter,done:false,time:0,tries:0});
 const [ready,enable]=useState(false),[hint,show]=useState(false),[message,say]=useState(""),[notice,warn]=useState(""),[run,output]=useState(""),[saving,busy]=useState(false);
 async function post(action:string,savedCode?:string){
 const r=await fetch("/api/progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lessonId:id,owner,action,savedCode}),keepalive:true});
 if(r.status===401){location.replace("/login?callbackUrl="+encodeURIComponent(practiceAddress(key,index)));throw Error()}
 const data=await r.json();
 if(!data.saved)throw Error();
 return data
 }
 function recordActivity(action:string,code?:string){post(action,code).catch(()=>warn("Account sync failed. Your draft stays in this browser."))}
 useEffect(()=>{
 let active=true;
 async function load(){
 let draft:Entry|undefined;
 try{draft=JSON.parse(localStorage.getItem(storage)||"{}")[id]}catch{warn("Browser storage is unavailable.")}
 try{
 const r=await fetch("/api/progress",{cache:"no-store"});
 if(r.status===401){location.replace("/login?callbackUrl="+encodeURIComponent(practiceAddress(key,index)));return}
 const data=await r.json();const row=data.progress?.find((x:{lessonId:string})=>x.lessonId===id);
 if(row){
 const time=Date.parse(row.updatedAt);
 draft={done:row.completed,code:draft&&draft.time>time?draft.code:row.savedCode??draft?.code??starter,tries:Math.max(row.attempts,draft?.tries||0),time:Math.max(time,draft?.time||0)}
 }
 }catch{if(active)warn("Could not load account progress.")}
 if(active){if(draft)set(draft);enable(true);recordActivity("start")}
 }
 load();return()=>{active=false}
 },[storage,id,index,key,starter]);
 const pending=useRef<string|null>(null);
 function flush(){if(pending.current!==null){recordActivity("draft",pending.current);pending.current=null}}
 useEffect(()=>{window.addEventListener("pagehide",flush);return()=>{window.removeEventListener("pagehide",flush);flush()}},[id]);
 useEffect(()=>{const timer=setTimeout(flush,650);return()=>clearTimeout(timer)},[entry.code]);
 function update(next:Entry){
 set(next);
 try{const history=JSON.parse(localStorage.getItem(storage)||"{}");history[id]=next;localStorage.setItem(storage,JSON.stringify(history))}catch{warn("Could not save this draft in the browser.")}
 }
 async function check(){
 const code=entry.code;
 pending.current=null;
 busy(true);say("Checking…");
 update({...entry,time:Date.now(),tries:entry.tries+1});
 try{
 const data=await post("check",code);
 if(!data.passed){say(custom?"Try again. "+custom[5]:"Compare your code with the example, including punctuation and spaces.");return}
 update({...entry,time:Date.now(),tries:entry.tries+1,done:true});
 say(data.firstTime?"Correct. You earned 10 XP.":"Correct. Lesson completed.")
 }catch{say("Unable to save your answer. Check again to retry.")}
 finally{busy(false)}
 }
 return <div className="rc-home"><div className="lab"><Link href={"/courses/"+key}>{track.name} lessons</Link>
 <h1>{drill.title}</h1><div className="lab-grid"><section>
 <small>{track.name} · Lesson {index+1} of {total}</small>
 <h2>Your task</h2><p>{custom?.[4]||"Replace the blank in the editor to match this example."}</p>
 {custom?<p>{custom[5]}</p>:<pre>{example}</pre>}
 <button onClick={()=>{if(!hint)recordActivity("hint");show(!hint)}} aria-expanded={hint}>{hint?"Hide hint":"Show hint"}</button>
 {hint&&<pre>{custom?.[6]||blank}</pre>}
 </section>
 <section><label htmlFor="source">{key==="html"?"index.html":key==="css"?"style.css":"main.js"}</label>
 <textarea spellCheck={false} autoCapitalize="off" maxLength={15000} id="source" disabled={!ready||saving} value={entry.code} onChange={e=>{pending.current=e.target.value;update({...entry,code:e.target.value,time:Date.now()});say("")}}/>
 {key==="javascript"&&<button onClick={()=>{recordActivity("run");output(frame(key,entry.code)+"<!--"+Date.now()+"-->")}}>Run JavaScript</button>}</section>
 <section><strong>{key==="javascript"?"Output":"Live preview"}</strong>
 <iframe title="Practice result" sandbox={key==="javascript"?"allow-scripts":""} srcDoc={key==="javascript"?run:frame(key,entry.code)}/></section></div>
 <div className="lab-actions"><button disabled={!ready||saving} onClick={check}>Check answer</button><span role="status">{message||(entry.done?"Completed · ":"")+"Attempts · "+entry.tries}</span>
 {entry.done&&!saving&&<Link href={index+1===total?"/courses/"+key:address(key,index+1)}>{index+1===total?"View progress":"Next lesson"}</Link>}</div>
 <p>{notice}</p></div></div>
}
