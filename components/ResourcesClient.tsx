"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge, Button, Input, LayerCard, Text } from "@cloudflare/kumo";
import { BookOpen, Cards, Code, MagnifyingGlass, Question, Sparkle } from "@phosphor-icons/react";

const chips=["All","Cheatsheets","Guides","Glossary","Quizzes","Projects","Videos","Tools"];
const items=[
 {title:"HTML Cheatsheet",cat:"Cheatsheets",logo:"/logos/ascii/html5.webp",desc:"Tags, attributes, forms and semantic elements on one page.",level:"Beginner",time:"5 min"},
 {title:"CSS Cheatsheet",cat:"Cheatsheets",logo:"/logos/ascii/css3.webp",desc:"Selectors, box model, flex, grid and responsive rules.",level:"Beginner",time:"5 min"},
 {title:"JavaScript Cheatsheet",cat:"Cheatsheets",logo:"/logos/ascii/javascript.webp",desc:"Variables, functions, arrays, objects, DOM and events.",level:"Intermediate",time:"8 min"},
 {title:"HTML Beginner Guide",cat:"Guides",logo:"/logos/ascii/html5.webp",desc:"Build your first web page step by step.",level:"Beginner",time:"20 min"},
 {title:"CSS Layout Guide",cat:"Guides",logo:"/logos/ascii/css3.webp",desc:"Flex and grid layouts that work on phone and PC.",level:"Intermediate",time:"25 min"},
 {title:"JavaScript DOM Guide",cat:"Guides",logo:"/logos/ascii/javascript.webp",desc:"Select elements, change text and handle clicks.",level:"Intermediate",time:"25 min"},
 {title:"Web Glossary",cat:"Glossary",logo:"/logos/ascii/html5.webp",desc:"Simple meanings: tag, element, attribute, selector, function.",level:"Beginner",time:"10 min"},
 {title:"HTML Quiz",cat:"Quizzes",logo:"/logos/ascii/html5.webp",desc:"Test tags, links, images, tables and forms.",level:"Beginner",time:"10 min"},
 {title:"CSS Quiz",cat:"Quizzes",logo:"/logos/ascii/css3.webp",desc:"Test color, spacing, flex and grid.",level:"Intermediate",time:"10 min"},
 {title:"JavaScript Quiz",cat:"Quizzes",logo:"/logos/ascii/javascript.webp",desc:"Test variables, loops, functions and arrays.",level:"Intermediate",time:"10 min"},
 {title:"Profile Page Project",cat:"Projects",logo:"/logos/ascii/html5.webp",desc:"Build a personal profile page with HTML and CSS.",level:"Beginner",time:"45 min"},
 {title:"Quiz App Project",cat:"Projects",logo:"/logos/ascii/javascript.webp",desc:"Build a working quiz app with JavaScript.",level:"Advanced",time:"90 min"},
 {title:"Code Editor Tools",cat:"Tools",logo:"/logos/ascii/javascript.webp",desc:"Monaco editor shortcuts, snippets and pretty print.",level:"Beginner",time:"5 min"},
 {title:"Daily Practice",cat:"Videos",logo:"/logos/ascii/css3.webp",desc:"One small challenge every day to keep your streak.",level:"Beginner",time:"10 min"},
];
export default function ResourcesClient(){
  const [chip,setChip]=useState("All"); const [q,setQ]=useState(""); const [favs,setFavs]=useState<string[]>([]);
  const shown=useMemo(()=>items.filter(i=>(chip==="All"||i.cat===chip)&&(i.title+i.desc).toLowerCase().includes(q.toLowerCase())),[chip,q]);
  const featured=items[0];
  const toggle=(t:string)=>setFavs(favs.includes(t)?favs.filter(x=>x!==t):[...favs,t]);
  return <div className="grid gap-6">
    <LayerCard className="kumo-double p-4"><div className="flex items-center gap-2"><MagnifyingGlass size={16}/>
      <Input aria-label="Search resources" placeholder="Search cheatsheets, guides, glossary..." value={q} onChange={(e:any)=>setQ(e.target.value)}/></div></LayerCard>
    <div className="flex gap-2 overflow-x-auto pb-1">
      {chips.map(c=><Button data-cli="tab" key={c} aria-pressed={chip===c} variant={chip===c?"primary":"secondary"} onClick={()=>setChip(c)}>{c}</Button>)}
    </div>
    <LayerCard className="kumo-double overflow-hidden"><div className="grid md:grid-cols-[1fr_320px]">
      <div className="grid gap-3 p-8">
        <div><Badge variant="secondary"><Sparkle size={16}/> Featured</Badge></div>
        <Text as="h2" variant="heading" size="lg">{featured.title}</Text>
        <Text variant="secondary">{featured.desc}</Text>
        <div className="flex flex-wrap gap-2"><Badge variant="secondary">{featured.level}</Badge><Badge variant="secondary">{featured.time}</Badge><Badge variant="secondary">Free</Badge></div>
        <div><Link href="/learn" data-cli="primary">Learn More</Link></div>
      </div>
      <div className="flex items-center justify-center bg-kumo-base py-10"><img src={featured.logo} alt="" width={120} height={120}/></div>
    </div></LayerCard>
    <Text variant="secondary" size="sm">{shown.length} resources</Text>
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {shown.map(i=>(
        <LayerCard key={i.title} className="kumo-double overflow-hidden"><div className="grid">
          <div className="flex items-center justify-center bg-kumo-base py-8"><img src={i.logo} alt="" width={72} height={72}/></div>
          <div className="grid gap-3 p-5">
            <div className="flex items-start gap-2"><div><Text variant="heading">{i.title}</Text>
              <Text variant="secondary" size="sm">{i.desc}</Text></div><span className="flex-1"/>
              <button data-cli="compact" aria-pressed={favs.includes(i.title)} aria-label={`Save ${i.title}`} onClick={()=>toggle(i.title)}>{favs.includes(i.title) ? "Saved" : "Save"}</button></div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">{i.cat==="Quizzes"?<Question size={16}/>:i.cat==="Guides"?<BookOpen size={16}/>:i.cat==="Cheatsheets"?<Cards size={16}/>:<Code size={16}/>} {i.cat}</Badge>
              <Badge variant="secondary">{i.level}</Badge><Badge variant="secondary">{i.time}</Badge><Badge variant="secondary">Free</Badge>
            </div>
            <div><Link href={i.cat==="Quizzes"?"/quiz":i.cat==="Projects"?"/projects":"/learn"} data-cli="action">Learn More</Link></div>
          </div>
        </div></LayerCard>))}
    </div>
    {shown.length===0?<Text variant="secondary">No resources match.</Text>:null}
  </div>;
}
