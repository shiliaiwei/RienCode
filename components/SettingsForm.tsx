
"use client";
import { useEffect, useState } from "react";
import { Badge, Button, Input, LayerCard, Switch, Text } from "@cloudflare/kumo";
import { Bell, CalendarCheck, CheckCircle, Gear, Moon, Sun, Translate, UserCircle } from "@phosphor-icons/react";
export default function SettingsForm({initialName="",provider=""}:{initialName?:string;provider?:string}){
 const [name,setName]=useState(initialName); const [lang,setLang]=useState("en");
 const [dark,setDark]=useState(true); const [goal,setGoal]=useState("10"); const [notify,setNotify]=useState(true); const [msg,setMsg]=useState("");
 useEffect(()=>{ try{ const s=JSON.parse(localStorage.getItem("riencode:settings")||"{}");
   if(s.lang)setLang(s.lang); if(s.goal)setGoal(s.goal); if(typeof s.notify==="boolean")setNotify(s.notify);
   const mode=localStorage.getItem("riencode:mode")||"dark"; setDark(mode!=="light"); }catch{} },[]);
 const applyMode=(d:boolean)=>{ setDark(d); document.documentElement.dataset.mode=d?"dark":"light"; localStorage.setItem("riencode:mode",d?"dark":"light"); };
 const save=async()=>{ localStorage.setItem("riencode:settings",JSON.stringify({lang,goal,notify}));
   try{ const r=await fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name})});
     setMsg(r.ok?"Settings saved.":"Settings saved on this device. Sign in to save your name."); }catch{setMsg("Settings saved on this device.");} };
 return <LayerCard className="kumo-double p-8"><div className="grid gap-5">
  <div className="flex items-center gap-2"><Gear size={20}/><Text variant="heading" size="lg">Personal settings</Text></div>
  <div className="grid gap-2"><Text variant="secondary" size="sm"><UserCircle size={16}/> Profile name</Text>
   <Input aria-label="Profile name" placeholder="Your name" value={name} onChange={(e:any)=>setName(e.target.value)} /></div>
  <div className="grid gap-2"><Text variant="secondary" size="sm"><Translate size={16}/> Language</Text>
   <div className="flex gap-2">
    <Button variant={lang==="en"?"primary":"secondary"} onClick={()=>setLang("en")}>English</Button>
    <Button variant={lang==="kh"?"primary":"secondary"} onClick={()=>setLang("kh")}><span lang="km">ខ្មែរ</span></Button>
   </div></div>
  <div className="grid gap-2"><Text variant="secondary" size="sm">{dark?<Moon size={16}/>:<Sun size={16}/>} Theme</Text>
   <div className="flex gap-2">
    <Button variant={dark?"primary":"secondary"} onClick={()=>applyMode(true)}><Moon size={16}/>Dark</Button>
    <Button variant={!dark?"primary":"secondary"} onClick={()=>applyMode(false)}><Sun size={16}/>Light</Button>
   </div></div>
  <div className="grid gap-2"><Text variant="secondary" size="sm"><CalendarCheck size={16}/> Daily goal XP</Text>
   <div className="flex gap-2">{["5","10","20","50"].map(g=>(
     <Button key={g} variant={goal===g?"primary":"secondary"} onClick={()=>setGoal(g)}>{g} XP</Button>))}</div></div>
  <Switch label="Notifications" checked={notify} onCheckedChange={(v:boolean)=>setNotify(v)} />
  <div className="flex items-center gap-2"><Bell size={16}/><Text variant="secondary" size="sm">Daily practice reminder {notify?"on":"off"}</Text></div>
  {provider?<div><Badge variant="secondary">Account provider: {provider}</Badge></div>:<div><Badge variant="secondary">Not signed in</Badge></div>}
  <div><Button variant="primary" onClick={save}><CheckCircle size={16}/>Save settings</Button></div>
  {msg?<Text variant="secondary">{msg}</Text>:null}
 </div></LayerCard>;
}
