
"use client";
import { useEffect, useState } from "react";
import { Badge, Button, Input, LayerCard, Switch, Text } from "@cloudflare/kumo";
import { Bell, CalendarCheck, CheckCircle, Gear, Moon, Sun, Translate, UserCircle } from "@phosphor-icons/react";
export default function SettingsForm({initialName="",provider=""}:{initialName?:string;provider?:string}){
 const [name,setName]=useState(initialName); const [email,setEmail]=useState(""); const [username,setUsername]=useState(""); const [lang,setLang]=useState("en");
 const [dark,setDark]=useState(true); const [goal,setGoal]=useState("10"); const [notify,setNotify]=useState(true); const [twoFactor,setTwoFactor]=useState(false); const [msg,setMsg]=useState("");
 useEffect(()=>{ fetch("/api/auth/session").then(r=>r.json()).then(d=>{if(d?.user?.email)setEmail(d.user.email); if(d?.user?.name&&!initialName)setName(d.user.name);}).catch(()=>{}); try{ const s=JSON.parse(localStorage.getItem("riencode:settings")||"{}");
   if(s.lang)setLang(s.lang); if(s.goal)setGoal(s.goal); if(typeof s.notify==="boolean")setNotify(s.notify); if(typeof s.twoFactor==="boolean")setTwoFactor(s.twoFactor);
   const mode=localStorage.getItem("riencode:mode")||"dark"; setDark(mode!=="light"); }catch{} },[]);
 const applyMode=(d:boolean)=>{ setDark(d); document.documentElement.dataset.mode=d?"dark":"light"; localStorage.setItem("riencode:mode",d?"dark":"light"); };
 const save=async()=>{ localStorage.setItem("riencode:settings",JSON.stringify({lang,goal,notify,twoFactor}));
   try{ const r=await fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,username})});
     setMsg(r.ok?"Settings saved.":"Settings saved on this device. Sign in to save your name."); }catch{setMsg("Settings saved on this device.");} };
 return <LayerCard className="kumo-double settings-form-card p-8"><div className="settings-form-grid">
  <div className="flex items-center gap-2"><Gear size={20}/><Text variant="heading" size="lg">Personal settings</Text></div>
  <div className="grid gap-2"><Text variant="secondary" size="sm"><UserCircle size={16}/> Profile name</Text>
   <Input aria-label="Profile name" placeholder="Your name" value={name} onChange={(e:any)=>setName(e.target.value)} /></div>
  <div className="grid gap-2"><Text variant="secondary" size="sm">Username</Text>
   <Input aria-label="Username" placeholder="username" value={username} onChange={(e:any)=>setUsername(e.target.value)} /></div>
  <div className="grid gap-2"><Text variant="secondary" size="sm">Email</Text>
   <Input aria-label="Email" placeholder="you@example.com" value={email} onChange={(e:any)=>setEmail(e.target.value)} />
   <Text variant="secondary" size="sm">Email change needs verification with Google or GitHub before it replaces your sign-in email.</Text></div>
  <div className="grid gap-2"><Text variant="secondary" size="sm"><Translate size={16}/> Language</Text>
   <div className="flex gap-2">
    <Button variant="secondary" className={lang==="en"?"yt-chip-active":""} onClick={()=>setLang("en")}>English</Button>
    <Button variant="secondary" className={lang==="kh"?"yt-chip-active":""} onClick={()=>setLang("kh")}><span lang="km">ខ្មែរ</span></Button>
   </div></div>
  <div className="grid gap-2"><Text variant="secondary" size="sm">{dark?<Moon size={16}/>:<Sun size={16}/>} Theme</Text>
   <div className="flex gap-2">
    <Button variant="secondary" className={dark?"yt-chip-active":""} onClick={()=>applyMode(true)}><Moon size={16}/>Dark</Button>
    <Button variant="secondary" className={!dark?"yt-chip-active":""} onClick={()=>applyMode(false)}><Sun size={16}/>Light</Button>
   </div></div>
  <div className="grid gap-2"><Text variant="secondary" size="sm"><CalendarCheck size={16}/> Daily goal XP</Text>
   <div className="flex gap-2">{["5","10","20","50"].map(g=>(
     <Button key={g} variant="secondary" className={goal===g?"yt-chip-active":""} onClick={()=>setGoal(g)}>{g} XP</Button>))}</div></div>
  <div className="grid gap-2"><Text variant="secondary" size="sm">Protect your account, two-factor authentication (optional)</Text>
   <Switch label="Require authenticator code at sign in" checked={twoFactor} onCheckedChange={(v:boolean)=>setTwoFactor(v)} />
   <Text variant="secondary" size="sm">{twoFactor?"On. Add your authenticator app in Google or GitHub account security.":"Off. Google and GitHub sign in stays as normal."}</Text></div>
  <Switch label="Notifications" checked={notify} onCheckedChange={(v:boolean)=>setNotify(v)} />
  <div className="flex items-center gap-2"><Bell size={16}/><Text variant="secondary" size="sm">Daily practice reminder {notify?"on":"off"}</Text></div>
  {provider?<div><Badge variant="secondary">Account provider: {provider}</Badge></div>:<div><Badge variant="secondary">Not signed in</Badge></div>}
  <div><Button variant="primary" onClick={save}><CheckCircle size={16}/>Save settings</Button></div>
  {msg?<Text variant="secondary">{msg}</Text>:null}
 </div></LayerCard>;
}
