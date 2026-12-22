"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Badge, Button, Input, LayerCard, Meter, Text } from "@cloudflare/kumo";
import { BookmarkSimple, Certificate, Clock, Coins, GraduationCap, Heart, Lightning, MagnifyingGlass, Play, Stack, Trophy } from "@phosphor-icons/react";
import { curriculum } from "@/lib/curriculum";

type Module={id:string;course:string;logo:string;color:string;name:string;lessons:number;category:string;difficulty:string;tier:string;type:string;state:string;status:string;time:string;xp:number};
const modules:Module[]=curriculum.flatMap(c=>c.groups.map((g,i)=>{
  const lessons=("lessons" in g?g.lessons.length:(g as any).count) as number;
  return {id:`${c.key}-${g.name}`,course:c.name,logo:c.logo,color:c.key==="html"?"#FF7A45":c.key==="css"?"#3EA6FF":"#FFC800",name:g.name,lessons,category:c.name,
    difficulty:i<2?"Beginner":i<5?"Intermediate":"Advanced",tier:`Tier ${Math.min(3,Math.floor(i/3)+1)}`,
    type:i%3===2?"Project":"Lesson",state:"Free",status:"Not started",time:`${lessons*12} min`,xp:lessons*10};
}));
const jobPaths=[
 {name:"Frontend Developer",desc:"HTML, CSS and JavaScript to build real websites.",logo:"/logos/javascript.svg",modules:24,time:"52 hours"},
 {name:"Web Designer",desc:"Layout, color, responsive design and animation.",logo:"/logos/css3.svg",modules:15,time:"30 hours"},
 {name:"JavaScript Developer",desc:"Data, functions, DOM, events and async code.",logo:"/logos/javascript.svg",modules:9,time:"24 hours"},
];
const skillPaths=curriculum.map(c=>({name:`${c.name} Skill Path`,desc:`${c.total} lessons in ${c.groups.length} groups, step by step.`,logo:c.logo,modules:c.groups.length,time:`${c.total*12} min`}));
const certs=curriculum.map(c=>({name:`${c.name} Certificate`,desc:`Finish all ${c.name} modules and pass the quiz.`,logo:c.logo}));

function Filter({label,value,set,options}:{label:string;value:string;set:(v:string)=>void;options:string[]}){
  return <label className="grid gap-1"><Text variant="secondary" size="sm">{label}</Text>
    <select aria-label={label} value={value} onChange={e=>set(e.target.value)}
      className="kumo-double-control rounded-lg bg-kumo-base px-3 py-2 text-sm">
      <option>All</option>{options.map(o=><option key={o}>{o}</option>)}
    </select></label>;
}

export default function CoursesClient(){
  const [tab,setTab]=useState<"modules"|"paths"|"certifications">("modules");
  const [view,setView]=useState<"all"|"favourite">("all");
  const [q,setQ]=useState(""); const [favs,setFavs]=useState<string[]>([]); const [enrolled,setEnrolled]=useState<string[]>([]);
  const [cat,setCat]=useState("All"),[diff,setDiff]=useState("All"),[tier,setTier]=useState("All"),[type,setType]=useState("All"),[state,setState]=useState("All"),[status,setStatus]=useState("All");
  useEffect(()=>{try{setFavs(JSON.parse(localStorage.getItem("riencode:fav-module-cards")||"[]"));setEnrolled(JSON.parse(localStorage.getItem("riencode:enrolled")||"[]"));}catch{}},[]);
  const toggleFav=(id:string)=>{const n=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];setFavs(n);localStorage.setItem("riencode:fav-module-cards",JSON.stringify(n));};
  const enroll=(name:string)=>{const n=enrolled.includes(name)?enrolled: [...enrolled,name];setEnrolled(n);localStorage.setItem("riencode:enrolled",JSON.stringify(n));};
  const shown=useMemo(()=>modules.filter(m=>
    (view==="all"||favs.includes(m.id))&&m.name.toLowerCase().includes(q.toLowerCase())&&
    (cat==="All"||m.category===cat)&&(diff==="All"||m.difficulty===diff)&&(tier==="All"||m.tier===tier)&&
    (type==="All"||m.type===type)&&(state==="All"||m.state===state)&&(status==="All"||m.status===status)
  ),[q,view,favs,cat,diff,tier,type,state,status]);

  const pathCard=(p:any)=>(
    <LayerCard key={p.name} className="kumo-double p-6"><div className="grid gap-3">
      <div className="flex items-start gap-3"><img src={p.logo} alt="" width={44} height={44}/>
        <div><Text variant="heading">{p.name}</Text><Text variant="secondary" size="sm">{p.desc}</Text></div></div>
      <div className="flex flex-wrap gap-2"><Badge variant="secondary"><Stack size={16}/> {p.modules} modules</Badge>
        <Badge variant="secondary"><Clock size={16}/> {p.time}</Badge><Badge variant="secondary">Free</Badge></div>
      <Meter label={`${p.name} progress`} value={enrolled.includes(p.name)?5:0} customValue={enrolled.includes(p.name)?"Enrolled":"0%"} />
      <div>{enrolled.includes(p.name)
        ?<Link href="/learn"><Button variant="primary"><Play size={16}/>Continue Path</Button></Link>
        :<Button variant="primary" onClick={()=>enroll(p.name)}><GraduationCap size={16}/>Enroll</Button>}</div>
    </div></LayerCard>);

  return <div className="grid gap-6">
    <div className="flex flex-wrap gap-2 border-b border-kumo-line pb-3">
      {([["modules","Modules"],["paths","Paths"],["certifications","Certifications"]] as const).map(([k,label])=>(
        <button key={k} onClick={()=>setTab(k)} className={tab===k?"yt-chip-active":"yt-chip"}>{label}</button>))}
    </div>

    {tab==="modules"&&<>
      <div className="flex flex-wrap items-center gap-3">
        <Text as="h2" variant="heading" size="lg">Modules</Text><span className="flex-1"/>
        <button className={view==="all"?"yt-chip-active":"yt-chip"} onClick={()=>setView("all")}>All</button>
        <button className={view==="favourite"?"yt-chip-active flex items-center gap-1":"yt-chip flex items-center gap-1"} onClick={()=>setView("favourite")}><Heart size={20}/>Favourite</button>
      </div>
      <LayerCard className="kumo-double p-4"><div className="grid gap-3">
        <div className="flex items-center gap-2"><MagnifyingGlass size={16}/><Input aria-label="Search modules" placeholder="Search modules" value={q} onChange={(e:any)=>setQ(e.target.value)}/></div>
        <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
          <Filter label="Categories" value={cat} set={setCat} options={["HTML","CSS","JavaScript"]}/>
          <Filter label="Difficulty" value={diff} set={setDiff} options={["Beginner","Intermediate","Advanced"]}/>
          <Filter label="Tiers" value={tier} set={setTier} options={["Tier 1","Tier 2","Tier 3"]}/>
          <Filter label="Type" value={type} set={setType} options={["Lesson","Project"]}/>
          <Filter label="State" value={state} set={setState} options={["Free"]}/>
          <Filter label="Status" value={status} set={setStatus} options={["Not started"]}/>
        </div>
      </div></LayerCard>
      <Text variant="secondary" size="sm">{shown.length} modules, HTML, CSS, JavaScript</Text>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shown.map(m=>(
          <LayerCard key={m.id} className="kumo-double lesson-card overflow-hidden" style={{"--hue":m.color} as React.CSSProperties}><div className="grid">
            <div className="lesson-card-art flex items-center justify-center py-8"><img className="lesson-card-logo" src={m.logo} alt="" width={72} height={72}/></div>
            <div className="grid gap-3 p-5">
              <div className="flex items-start gap-2"><div><Text variant="heading">{m.name}</Text>
                <Text variant="secondary" size="sm"><span className="course-label">{m.course}</span>, {m.lessons} lessons</Text></div><span className="flex-1"/>
                <button aria-label={`Favourite ${m.name}`} onClick={()=>toggleFav(m.id)}><Heart size={20} weight={favs.includes(m.id)?"fill":"regular"}/></button></div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary"><Lightning size={16}/> {m.difficulty}</Badge>
                <Badge variant="secondary"><Clock size={16}/> {m.time}</Badge>
                <Badge variant="secondary"><Coins size={16}/> {m.xp} XP</Badge>
                <Badge variant="secondary">{m.tier}</Badge><Badge variant="secondary">{m.type}</Badge>
              </div>
              <div className="flex items-center gap-2"><Badge variant="secondary">Free</Badge><span className="flex-1"/>
                <Button variant="ghost" aria-label={`Bookmark ${m.name}`} onClick={()=>toggleFav(m.id)}><BookmarkSimple size={16} weight={favs.includes(m.id)?"fill":"regular"}/></Button>
                <Link href={"/courses/"+m.course.toLowerCase()}><Button variant="primary" className="start-btn"><Play size={16}/>Start</Button></Link></div>
            </div>
          </div></LayerCard>))}
      </div>
      {shown.length===0?<Text variant="secondary">No modules match.</Text>:null}
    </>}

    {tab==="paths"&&<>
      <Text as="h2" variant="heading" size="lg">Job Role Paths</Text>
      <div className="grid gap-4 md:grid-cols-3">{jobPaths.map(pathCard)}</div>
      <Text as="h2" variant="heading" size="lg">Skill Paths</Text>
      <div className="grid gap-4 md:grid-cols-3">{skillPaths.map(pathCard)}</div>
    </>}

    {tab==="certifications"&&<>
      <Text as="h2" variant="heading" size="lg">Certifications</Text>
      <div className="grid gap-4 md:grid-cols-3">{certs.map(c=>(
        <LayerCard key={c.name} className="kumo-double p-6"><div className="grid gap-3">
          <div className="flex items-start gap-3"><img src={c.logo} alt="" width={44} height={44}/>
            <div><Text variant="heading">{c.name}</Text><Text variant="secondary" size="sm">{c.desc}</Text></div></div>
          <div className="flex gap-2"><Badge variant="secondary"><Certificate size={16}/> Certificate</Badge><Badge variant="secondary"><Trophy size={16}/> Free</Badge></div>
          <div><Link href="/quiz"><Button variant="primary" className="start-btn"><Play size={16}/>Start</Button></Link></div>
        </div></LayerCard>))}</div>
    </>}
  </div>;
}
