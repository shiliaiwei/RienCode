"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Button, Input, LayerCard, Meter, Text, Textarea } from "@cloudflare/kumo";
import { ArrowSquareOut, BookmarkSimple, Certificate, Code, Coins, DotsThree, Fire, Globe, GraduationCap, Heart, LinkSimple, MapPin, Medal, PencilSimple, Play, ShieldCheck, SignIn, Snowflake, Trophy, Wrench } from "@phosphor-icons/react";
import { MarkGithubIcon } from "@primer/octicons-react";

import RewardsPanel from "./RewardsPanel"
import LevelPin from "./LevelPin"
import {tier} from "@/lib/league"
export type ProfileData = {
 owner:string;siteSeconds:number;
 league:{alias:string;city:string;school:string};
  signedIn: boolean; name: string; email: string; image: string; provider: string;
  xp: number; level: number; streak: number; lessonsDone: number;
  username: string; location: string; summary: string; socials: string; interests: string;
  skills: string; toolstack: string; certifications: string; isPublic: boolean;
  badges: { name: string; description: string }[];
  daily: { day: string; completed: boolean; xpEarned: number }[];
  history: { seconds:number;steps:number;claimed:boolean;lessonId: string; completed: boolean; xpEarned: number }[];
  courseDone: Record<string, number>;
};
const courses=[{key:"html",name:"HTML",logo:"/logos/html5.svg",total:60,color:"#FF7A45"},{key:"css",name:"CSS",logo:"/logos/css3.svg",total:80,color:"#3EA6FF"},{key:"javascript",name:"JavaScript",logo:"/logos/javascript.svg",total:120,color:"#FFC800"}];
const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function Section({title,children}:{title:string;children:React.ReactNode}){
  return <section className="grid gap-3"><Text as="h2" variant="heading">{title}</Text>{children}</section>;
}
function Empty({text,action,onClick}:{text:string;action:string;onClick:()=>void}){
  return <LayerCard className="kumo-double p-6"><div className="grid justify-items-center gap-3 text-center">
    <Text as="p" variant="secondary">{text}</Text>
    <Button variant="ghost" onClick={onClick}><PencilSimple size={16}/>{action}</Button></div></LayerCard>;
}

export default function ProfileClient({data}:{data:ProfileData}){
  const profileKey="riencode:profile:"+data.owner
  const favoritesKey="riencode:fav-modules:"+data.owner
  const [tab,setTab]=useState<"about"|"badges">("about"); const [period,setPeriod]=useState<"week"|"total">("week");
  const [editing,setEditing]=useState("");
  const [msg,setMsg]=useState(""); const [favs,setFavs]=useState<string[]>([]);
  const [f,setF]=useState({name:data.name,username:data.username,location:data.location,summary:data.summary,socials:data.socials,interests:data.interests,skills:data.skills,toolstack:data.toolstack,certifications:data.certifications,isPublic:data.isPublic});
  useEffect(()=>{try{setFavs(JSON.parse(localStorage.getItem(favoritesKey)||"[]"));}catch{}},[]);
  const save=async(patch:Partial<typeof f>)=>{
    const next={...f,...patch};
    try{const r=await fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(next)});
      if(r.status===409){setMsg("Username already taken. Choose another.");return;}
      if(!r.ok){setMsg("Profile not saved. Sign in and try again.");return;}
      setF(next); localStorage.setItem(profileKey,JSON.stringify(next)); setEditing(""); setMsg("Profile saved.");}
    catch{setMsg("Profile not saved. Try again.");}
  };
  const initials=(f.name||"").split(" ").map(w=>w[0]).slice(0,2).join("").toUpperCase();
  const username=f.username||"claiming";
  const levelXp=data.xp%100, levelTarget=100;
  const weeklyXp=data.daily.filter(d=>d.completed).reduce((a,d)=>a+d.xpEarned,0);
  const weeks=Math.floor(data.streak/7);
  const editBox=(key:keyof typeof f,label:string,area=false)=>editing===key?(
    <LayerCard className="kumo-double p-4"><div className="grid gap-3">
      {area?<Textarea aria-label={label} placeholder={label} value={String(f[key]??"")} onChange={(e:any)=>setF({...f,[key]:e.target.value})} />
           :<Input aria-label={label} placeholder={label} value={String(f[key]??"")} onChange={(e:any)=>setF({...f,[key]:e.target.value})} />}
      <div className="flex gap-2"><Button variant="primary" onClick={()=>save({[key]:f[key]} as Partial<typeof f>)}>Save</Button>
      <Button variant="secondary" onClick={()=>setEditing("")}>Cancel</Button></div></div></LayerCard>):null;
  const toggleFav=(k:string)=>{const n=favs.includes(k)?favs.filter(x=>x!==k):[...favs,k];setFavs(n);localStorage.setItem(favoritesKey,JSON.stringify(n));};
  const chips=(v:string)=>v.split(",").map(s=>s.trim()).filter(Boolean);

  return <div className="mx-auto w-full max-w-6xl px-6 py-8">
    <div className="profile-hero">
    <div className="flex flex-wrap items-center gap-5">
      <div className="profile-avatar-ring" title={"Level "+data.level} style={{"--ring":tier(data.level)[1],padding:4} as React.CSSProperties}>
      {data.image?<img src={data.image} alt="" width={96} height={96} style={{borderRadius:"50%",objectFit:"cover",height:96}}/>
      :<div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#272727]"><Text variant="heading" size="lg">{initials}</Text></div>}{data.streak>0&&<span className="avatar-fire" style={{right:-2,bottom:-2}}><Fire size={22} weight="fill" color="#FF9600"/></span>}</div>
      <div className="profile-identity">
        <div className="profile-name-row flex flex-wrap items-center gap-2">
          <Text as="h1" variant="heading" size="lg">{f.name}</Text><LevelPin level={data.level}/>
          {data.provider==="github"?<MarkGithubIcon size={16}/>:data.provider==="google"?<img src="/logos/google.svg" alt="Google" width={16} height={16}/>:null}
        </div>
        <span className="profile-username">@{username}</span>
        <div className="profile-location-row flex items-center gap-1"><MapPin size={16}/><Text variant="secondary" size="sm">{f.location||"Add your location"}</Text></div>
      </div>
      <span className="flex-1"/>
      <div className="flex flex-wrap gap-2">
        {data.signedIn?<>
          <Button variant="secondary" onClick={()=>{setEditing(editing==="header"?"":"header");setTimeout(()=>document.getElementById("edit-profile-form")?.scrollIntoView({behavior:"smooth",block:"center"}),50);}}><PencilSimple size={16}/>Edit profile</Button>
          <Button variant={f.isPublic?"primary":"secondary"} onClick={()=>save({isPublic:!f.isPublic})}><Globe size={16}/>{f.isPublic?"Profile is public":"Make your profile public"}</Button>
        </>:<Link href="/login"><Button variant="primary"><SignIn size={16}/>Sign in</Button></Link>}
        <Button variant="ghost" aria-label="More"><DotsThree size={16}/></Button>
      </div>
    </div>
    <div className="profile-stats">
      <div className="profile-stat xp"><b>{data.xp}</b>Total XP</div>
      <div className="profile-stat level"><b>Level {data.level}</b>Current level</div>
      <div className="profile-stat lessons"><b>{data.lessonsDone}</b>Lessons complete</div>
      <div className="profile-stat streak"><b><Fire size={24} weight="fill" color="#FF9600"/> {data.streak}</b>Day streak</div>
    </div></div>
    <LayerCard className="kumo-double mt-5 p-6"><div className="grid gap-4">
      <Text as="h2" variant="heading" size="lg">Course stats</Text>
      <div className="stats-filter" role="group" aria-label="Stats period">
      {(["week","total"] as const).map(v=><button key={v} onClick={()=>setPeriod(v)} className={period===v?"yt-chip-active":"yt-chip"}>{v==="week"?"This week":"Total"}</button>)}
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <div className="profile-stat xp"><b>{period==="week"?weeklyXp:data.xp} XP</b>{period==="week"?"This week":"Total XP"}</div>
        <div className="profile-stat level"><b>Level {data.level}</b>Rank</div>
        <div className="profile-stat lessons"><b className="cambodia-region"><img src="/flags/cambodia.svg" alt="Cambodia flag" width={36} height={24}/>{data.league.city||f.location||"Cambodia"}</b>Region</div>
        <div className="profile-stat streak"><b><Fire size={24} weight="fill" color="#FF9600"/> {data.streak}</b>Day streak</div>
      </div>
      {courses.map(c=>{const done=data.courseDone[c.key]||0;const remain=Math.max(0,c.total-done);const pct=Math.min(100,Math.round(done/c.total*100));return(
        <div key={c.key} className="grid gap-2">
          <div className="flex flex-wrap items-center gap-2" style={{"--hue":c.color} as React.CSSProperties}><img src={c.logo} alt="" width={22} height={22}/><span className="course-label">{c.name}</span>
          <Text variant="secondary" size="sm">{done} complete · {remain} remain · {pct}%</Text><span className="flex-1"/>
          <Text variant="secondary" size="sm"><Certificate size={18}/> Certificate {pct}%</Text></div>
          <div className="stat-bar" style={{"--hue":c.color} as React.CSSProperties} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={c.name+" lesson and certificate progress"}><span style={{width:pct+"%"}}/></div>
        </div>);})}
    </div></LayerCard>
    {data.signedIn&&<RewardsPanel data={data}/> }
    {editing==="header"?<LayerCard id="edit-profile-form" className="kumo-double mt-4 p-4"><div className="grid gap-3 md:grid-cols-3">
      <Input aria-label="Name" placeholder="Name" value={f.name} onChange={(e:any)=>setF({...f,name:e.target.value})}/>
      <Input aria-label="Username" placeholder="Username" value={f.username} onChange={(e:any)=>setF({...f,username:e.target.value})}/>
      <Input aria-label="Location" placeholder="Location" value={f.location} onChange={(e:any)=>setF({...f,location:e.target.value})}/>
      <div className="flex gap-2"><Button variant="primary" onClick={()=>save({})}>Save</Button><Button variant="secondary" onClick={()=>setEditing("")}>Cancel</Button></div>
    </div></LayerCard>:null}
    {msg?<div className="mt-3"><Text variant="secondary" size="sm">{msg}</Text></div>:null}

    {/* Tabs */}
    <div className="mt-8 flex gap-6 border-b border-kumo-line">
      {(["about","badges"] as const).map(t=>(
        <button key={t} onClick={()=>setTab(t)} className="pb-3" style={tab===t?{borderBottom:"2px solid #F1F1F1",marginBottom:-1}:{}}>
          <Text variant={tab===t?"heading":"secondary"}>{t==="about"?"About":"Badges"}</Text>
        </button>))}
    </div>

    {tab==="badges"?<div className="mt-6 grid gap-4 md:grid-cols-3">
      {data.badges.length===0?<LayerCard className="kumo-double p-6"><div className="grid justify-items-center gap-2 text-center"><Trophy size={20}/><Text variant="secondary">No badges yet. Complete a course group to earn your first badge.</Text><Link href="/courses"><Button variant="ghost">Explore courses<ArrowSquareOut size={16}/></Button></Link></div></LayerCard>
      :data.badges.map(b=><LayerCard key={b.name} className="kumo-double p-6"><div className="grid gap-2"><Medal size={20}/><Text variant="heading">{b.name}</Text><Text variant="secondary" size="sm">{b.description}</Text></div></LayerCard>)}
    </div>:<div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_340px]">
      {/* Left */}
      <div className="grid gap-8">
        <Section title="Summary">
          {editing==="summary"?editBox("summary","Tell the world about yourself and your coding super powers...",true)
          :f.summary?<LayerCard className="kumo-double p-6"><div className="grid gap-3"><Text as="p" variant="secondary">{f.summary}</Text><div><Button variant="ghost" onClick={()=>setEditing("summary")}><PencilSimple size={16}/>Edit summary</Button></div></div></LayerCard>
          :<Empty text="Tell the world about yourself and your coding super powers..." action="Add summary" onClick={()=>setEditing("summary")}/>}
        </Section>

        <LayerCard className="kumo-double p-6"><div className="grid gap-5">
          <div className="grid justify-items-center gap-2 py-4">{/* eslint-disable-next-line @next/next/no-img-element */}<span className="flex items-center gap-3"><img src="/logo-primary.png" alt="" style={{height:44,width:"auto",display:"block"}}/><Text variant="heading" size="lg">RienCode</Text></span><Text variant="secondary" size="sm">RienCode Rank</Text></div>
          <div className="flex flex-wrap justify-center gap-2" aria-label="Level tiers">{[1,2,3,5,7,10].map(l=><span key={l} style={{opacity:data.level>=l?1:.45}}><LevelPin level={l} size="sm"/></span>)}</div>
          <div className="flex items-end gap-3"><Text variant="secondary">Lvl</Text><Text variant="heading" size="lg">{data.level}</Text>
            <Badge variant="secondary">Level</Badge><span className="flex-1"/><Text variant="secondary" size="sm">{levelXp} / {levelTarget}</Text></div>
          <Meter label="Level progress" value={levelXp} customValue={`${levelXp} / ${levelTarget} XP`} />
          <div className="grid gap-3 border-t border-kumo-line pt-4 md:grid-cols-2">
            <div><Text variant="heading">Level {data.level}</Text><Text variant="secondary" size="sm">RienCode Rank</Text></div>
            <div><div className="flex gap-1">{[1,2,3].map(i=><span key={i} style={{opacity:data.level>=i*3?1:0.3,width:8,height:8,background:"currentColor",display:"inline-block",transform:"rotate(45deg)"}} />)}</div><Text variant="secondary" size="sm">Grade</Text></div>
          </div>
        </div></LayerCard>

        <LayerCard className="kumo-double p-6"><div className="grid gap-4">
          <div className="flex flex-wrap items-baseline gap-2"><Text as="h2" variant="heading">{data.xp} XP</Text><Text variant="secondary">earned on RienCode</Text></div>
          <div className="grid grid-cols-12 gap-1">{months.map(m=><Text key={m} variant="secondary" size="sm">{m}</Text>)}</div>
          <div className="grid grid-cols-12 gap-1" aria-label="XP heatmap">
            {Array.from({length:48}).map((_,i)=>{
              const active=i<Math.min(48,data.lessonsDone+data.daily.filter(d=>d.completed).length);
              return <div key={i} className="h-4 rounded-sm" style={{background:active?"#58CC02":"var(--color-kumo-line)",opacity:active?0.9:0.35}}/>;
            })}
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {[["Weekly Average",`${weeklyXp} XP`],["Total XP",String(data.xp)],["Weeks Active",`${weeks} weeks`]].map(([k,v])=>(
              <LayerCard key={k} className="kumo-double p-4"><Text variant="secondary" size="sm">{k}</Text><Text variant="heading">{v}</Text></LayerCard>))}
          </div>
          <div className="grid gap-2">{courses.map(c=>{const done=data.courseDone[c.key]||0;return(
            <div key={c.key} className="flex items-center gap-2"><img src={c.logo} alt="" width={16} height={16}/><Text variant="secondary" size="sm">{c.name} {done} / {c.total} lessons</Text></div>);})}
          </div>
        </div></LayerCard>

        <Section title="Certifications">
          {editing==="certifications"?editBox("certifications","Share your biggest achievements.",true)
          :f.certifications?<LayerCard className="kumo-double p-6"><div className="grid gap-3"><div className="flex gap-2"><Certificate size={20}/><Text variant="secondary">{f.certifications}</Text></div><div><Button variant="ghost" onClick={()=>setEditing("certifications")}><PencilSimple size={16}/>Edit certifications</Button></div></div></LayerCard>
          :<Empty text="Share with us your biggest achievements." action="Add certifications" onClick={()=>setEditing("certifications")}/>}
        </Section>

        <Section title="Achievements">
          <LayerCard className="kumo-double p-6"><div className="grid justify-items-center gap-3 text-center">
            {data.history.length===0?<><Text variant="secondary">You have not earned any achievements yet. Start with Lesson 1 building your track record.</Text>
            <Link href="/learn"><Button variant="ghost">Explore Lesson 1<ArrowSquareOut size={16}/></Button></Link></>
            :data.history.slice(0,5).map(h=><div key={h.lessonId} className="flex w-full items-center gap-2"><Trophy size={16}/><Text variant="secondary" size="sm">{h.lessonId}</Text><span className="flex-1"/><Badge variant="secondary">{h.completed?"Done":"Started"}, +{h.xpEarned} XP</Badge></div>)}
          </div></LayerCard>
        </Section>
      </div>

      {/* Right */}
      <div className="grid gap-8">
        <Section title="Socials">
          {editing==="socials"?editBox("socials","Add your social profiles and a website link.",true)
          :f.socials?<LayerCard className="kumo-double p-6"><div className="grid gap-3"><div className="flex gap-2"><LinkSimple size={16}/><Text variant="secondary" size="sm">{f.socials}</Text></div><div><Button variant="ghost" onClick={()=>setEditing("socials")}><PencilSimple size={16}/>Edit socials</Button></div></div></LayerCard>
          :<Empty text="Add your social profiles and a website link." action="Add socials" onClick={()=>setEditing("socials")}/>}
        </Section>

        <Section title="Weekly Streak">
          <LayerCard className="kumo-double p-6"><div className="grid gap-4">
            <div className="flex items-center gap-2"><Fire size={24} weight="fill" color="#FF9600"/><Text variant="heading" size="lg">{weeks} weeks</Text></div>
            <div className="flex items-center gap-2"><Text variant="secondary" size="sm">Weekly</Text><Badge variant="secondary">XP</Badge><span className="flex-1"/><Text variant="secondary" size="sm">{weeklyXp}/200</Text></div>
            <Meter label="Weekly XP" value={Math.min(100,Math.round(weeklyXp/2))} customValue={`${weeklyXp} / 200`} />
            <Text variant="heading">Streak Saver</Text>
            <div className="flex gap-3">{[1,2,3].map(i=><span key={i} className="kumo-double-control flex h-10 w-10 items-center justify-center rounded-full"><Snowflake size={16}/></span>)}</div>
            <Text variant="secondary" size="sm">Personal best: {weeks} weeks, {data.streak} day streak</Text>
          </div></LayerCard>
        </Section>

        <Section title="Top Interests">
          {editing==="interests"?editBox("interests","HTML, CSS, JavaScript")
          :f.interests?<LayerCard className="kumo-double p-6"><div className="grid gap-3"><div className="flex flex-wrap gap-2">{chips(f.interests).map(s=><Badge key={s} variant="secondary"><Heart size={16}/> {s}</Badge>)}</div><div><Button variant="ghost" onClick={()=>setEditing("interests")}><PencilSimple size={16}/>Edit interests</Button></div></div></LayerCard>
          :<Empty text="Let us know what are your top interests." action="Add interests" onClick={()=>setEditing("interests")}/>}
        </Section>

        <Section title="Badges">
          <LayerCard className="kumo-double p-6"><div className="grid justify-items-center gap-3 text-center">
            {data.badges.length===0?<Text variant="secondary">Your journey leaves marks. Badges are where they show. Earn them on Courses and Lessons.</Text>
            :data.badges.map(b=><div key={b.name} className="flex items-center gap-2"><Medal size={16}/><Text variant="secondary" size="sm">{b.name}</Text></div>)}
            <Button variant="ghost" onClick={()=>setTab("badges")}>View badges</Button>
          </div></LayerCard>
        </Section>

        <Section title="Skills">
          {editing==="skills"?editBox("skills","HTML, CSS, JavaScript")
          :f.skills?<LayerCard className="kumo-double p-6"><div className="grid gap-3"><div className="flex flex-wrap gap-2">{chips(f.skills).map(s=><Badge key={s} variant="secondary"><Code size={16}/> {s}</Badge>)}</div><div><Button variant="ghost" onClick={()=>setEditing("skills")}><PencilSimple size={16}/>Edit skills</Button></div></div></LayerCard>
          :<Empty text="Highlight the top skills that define how you work." action="Add skills" onClick={()=>setEditing("skills")}/>}
        </Section>

        <Section title="Toolstack">
          {editing==="toolstack"?editBox("toolstack","VS Code, GitHub, Chrome")
          :f.toolstack?<LayerCard className="kumo-double p-6"><div className="grid gap-3"><div className="flex flex-wrap gap-2">{chips(f.toolstack).map(s=><Badge key={s} variant="secondary"><Wrench size={16}/> {s}</Badge>)}</div><div><Button variant="ghost" onClick={()=>setEditing("toolstack")}><PencilSimple size={16}/>Edit toolstack</Button></div></div></LayerCard>
          :<Empty text="Add the tools you use every day." action="Add toolstack" onClick={()=>setEditing("toolstack")}/>}
        </Section>
      </div>
    </div>}
    {tab==="about"?<div className="mt-10 grid gap-8">
      <div className="grid gap-4 md:grid-cols-3">
        <LayerCard className="kumo-double p-6"><div className="flex items-center gap-3"><Coins size={20}/><div><Text variant="heading" size="lg">{data.xp}</Text><Text variant="secondary" size="sm">Free XP coins</Text></div><span className="flex-1"/><Badge variant="secondary">Free</Badge></div></LayerCard>
        <LayerCard className="kumo-double p-6"><div className="grid gap-2"><div className="flex items-center gap-2"><ShieldCheck size={20}/><Text variant="heading">Level {data.level}</Text></div><Meter label="Level progress" value={levelXp} customValue={`${levelXp} / ${levelTarget} XP`} /></div></LayerCard>
        <LayerCard className="kumo-double p-6"><div className="grid gap-2"><div className="flex items-center gap-2"><Fire size={24} weight="fill" color="#FF9600"/><Text variant="heading">Weekly Streak, {weeks} weeks</Text></div><div className="flex items-center gap-2"><Text variant="secondary" size="sm">Streak Saver</Text>{[1,2,3].map(i=><Snowflake key={i} size={16}/>)}</div></div></LayerCard>
      </div>

      <Section title="Academy Progress">
        <LayerCard className="kumo-double p-6"><div className="grid gap-4">
          {[...courses,{key:"general",name:"General",logo:"",total:260}].map(c=>{
            const done=c.key==="general"?data.lessonsDone:(data.courseDone[c.key]||0);
            const pct=Math.min(100,Math.round(done/c.total*100));
            return <div key={c.key} className="grid items-center gap-2 md:grid-cols-[180px_1fr_60px]">
              <div className="flex items-center gap-2">{c.logo?<img src={c.logo} alt="" width={20} height={20}/>:<GraduationCap size={20}/>}<Text variant="heading">{c.name}</Text></div>
              <Meter label={`${c.name} progress`} value={pct} customValue={`${pct}%`} />
              <Text variant="secondary" size="sm">{pct}%</Text></div>;})}
        </div></LayerCard>
      </Section>

      <Section title="Modules In Progress">
        <div className="grid gap-4 md:grid-cols-3">{courses.map(c=>{const done=data.courseDone[c.key]||0;const pct=Math.min(100,Math.round(done/c.total*100));return(
          <LayerCard key={c.key} className="kumo-double lesson-card p-6" style={{"--hue":c.color} as React.CSSProperties}><div className="grid gap-3">
            <div className="flex items-start gap-3"><img className="lesson-card-logo" src={c.logo} alt="" width={40} height={40}/><div><Text variant="heading">{c.name} Basics</Text><Text variant="secondary" size="sm">{done} / {c.total} lessons</Text></div><span className="flex-1"/>
            <button aria-label={`Favourite ${c.name}`} onClick={()=>toggleFav(c.key)}><Heart size={20} weight={favs.includes(c.key)?"fill":"regular"}/></button></div>
            <Meter label={`${c.name} module progress`} value={pct} customValue={`${pct}%`} />
            <div className="flex gap-2"><Link href="/learn"><Button variant="primary" className="start-btn"><Play size={16}/>{done>0?"Continue Module":"Start Module"}</Button></Link>
            <Button variant="ghost" aria-label={`Bookmark ${c.name}`} onClick={()=>toggleFav(c.key)}><BookmarkSimple size={16} weight={favs.includes(c.key)?"fill":"regular"}/></Button></div>
          </div></LayerCard>);})}</div>
      </Section>

      <Section title="Favourite Modules">
        {favs.length===0?<LayerCard className="kumo-double p-6"><div className="grid justify-items-center gap-2 text-center"><Heart size={20}/><Text variant="secondary">No favourite modules yet. Tap the heart on a module.</Text></div></LayerCard>
        :<div className="grid gap-4 md:grid-cols-3">{courses.filter(c=>favs.includes(c.key)).map(c=>(
          <LayerCard key={c.key} className="kumo-double lesson-card p-6" style={{"--hue":c.color} as React.CSSProperties}><div className="grid gap-3">
            <div className="flex items-start gap-3"><img className="lesson-card-logo" src={c.logo} alt="" width={40} height={40}/><div><Text variant="heading">{c.name} Basics</Text><Text variant="secondary" size="sm">{c.total} lessons</Text></div><span className="flex-1"/>
            <button aria-label={`Remove favourite ${c.name}`} onClick={()=>toggleFav(c.key)}><Heart size={20} weight="fill"/></button></div>
            <div><Link href="/learn"><Button variant="primary" className="start-btn"><Play size={16}/>Start Module</Button></Link></div>
          </div></LayerCard>))}</div>}
      </Section>
    </div>:null}
  </div>;
}
