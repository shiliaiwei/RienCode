
"use client";
import { useState } from "react";
import { Badge, Button, LayerCard, Text } from "@cloudflare/kumo";
import { CheckCircle, Question } from "@phosphor-icons/react";
const qs=[
 {q:"Which tag makes a big heading?",a:["<p>","<h1>","<div>"],ok:1},
 {q:"Which tag makes a paragraph?",a:["<p>","<img>","<a>"],ok:0},
 {q:"Which attribute gives a link address?",a:["src","href","alt"],ok:1},
 {q:"CSS property for text color?",a:["font","color","background"],ok:1},
 {q:"JavaScript keyword to declare a variable?",a:["let","make","var-name"],ok:0},
];
export default function QuizClient(){
 const [pick,setPick]=useState<number[]>(Array(qs.length).fill(-1)); const [done,setDone]=useState(false);
 const score=qs.filter((x,i)=>pick[i]===x.ok).length;
 return <div className="grid gap-4">{qs.map((x,i)=>(
  <LayerCard key={x.q} className="kumo-double p-6"><div className="grid gap-3">
   <div className="flex items-center gap-2"><Question size={20}/><Text variant="heading">{i+1}. {x.q}</Text></div>
   <div className="flex flex-wrap gap-2">{x.a.map((a,j)=>(
     <Button key={a} variant={pick[i]===j?"primary":"secondary"} onClick={()=>{const n=[...pick];n[i]=j;setPick(n);setDone(false);}}>{a}</Button>))}
   </div>
   {done?<Text variant="secondary">{pick[i]===x.ok?"Correct":"Correct answer: "+x.a[x.ok]}</Text>:null}
  </div></LayerCard>))}
  <div className="flex items-center gap-3"><Button variant="primary" onClick={()=>{setDone(true);window.dispatchEvent(new Event("riencode:quiz"))}}><CheckCircle size={16}/>Check quiz</Button>
  {done?<Badge variant="secondary">Score {score} / {qs.length}, +{score*2} XP practice</Badge>:null}</div>
 </div>;
}
