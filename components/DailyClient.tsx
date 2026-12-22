
"use client";
import { useState } from "react";
import Link from "next/link";
import { Badge, Button, LayerCard, Text } from "@cloudflare/kumo";
import { CalendarCheck, CheckCircle, Flame, Play } from "@phosphor-icons/react";
export default function DailyClient(){
 const [msg,setMsg]=useState("");
 const today=new Date().toISOString().slice(0,10);
 const complete=async()=>{ try{ const r=await fetch("/api/daily",{method:"POST"}); const d=await r.json().catch(()=>({}));
   setMsg(r.ok?(d.already?"Already done today. Streak safe.":"Daily practice done. +5 XP, streak updated."):"Sign in to save daily practice and streak."); }catch{setMsg("Sign in to save daily practice.");} };
 return <LayerCard className="kumo-double p-8"><div className="grid gap-4">
  <div className="flex items-center gap-2"><CalendarCheck size={20}/><Text variant="heading" size="lg">Today {today}</Text></div>
  <Text variant="secondary">Daily challenge: write a heading and a paragraph about your goal. Then mark practice done.</Text>
  <div className="flex flex-wrap gap-3">
   <Link href="/learn"><Button variant="primary"><Play size={16}/>Open lesson screen</Button></Link>
   <Button variant="secondary" onClick={complete}><CheckCircle size={16}/>Mark daily practice done</Button>
  </div>
  <div><Badge variant="secondary"><Flame size={16}/> +5 XP · keep your streak</Badge></div>
  {msg?<Text variant="secondary">{msg}</Text>:null}
 </div></LayerCard>;
}
