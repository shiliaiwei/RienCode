"use client";
import { useEffect, useRef, useState } from "react";
import { makePreview, type Files, type Language } from "@/lib/workspace";
import { tracks } from "@/lib/path";

const starter:Files={
  html:'<main>\n  <h1>Hello, world!</h1>\n  <button>Change color</button>\n</main>',
  css:`body {
  background: #020707;
  color: #54efe3;
  text-align: center;
  margin: 0;
  padding: 0;
}
main {
  min-height: 290px;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 20px;
  background: radial-gradient(ellipse, #092827, transparent 68%);
}
h1 { font-size: clamp(28px, 7vw, 48px); margin: 0; }
button {
  border: 1px solid;
  color: inherit;
  border-radius: 30px;
  background: transparent;
  padding: 8px 20px;
  cursor: pointer;
}`,
  javascript:`const button = document.querySelector("button");
let green = false;

button.addEventListener("click", () => {
  green = !green;
  document.body.style.color =
    green ? "#c2ff57" : "#54efe3";
});`,
};
const inserts:Files={html:"<>",css:"{}",javascript:"()"};
export default function HomeLab(){
 const [tab,setTab]=useState<Language>("html"),[code,setCode]=useState(starter);
 const [source,setSource]=useState(()=>makePreview(starter,"html",true));
 const input=useRef<HTMLTextAreaElement>(null);
 const [reset,setReset]=useState(0);
 useEffect(()=>{
   const timer=setTimeout(()=>setSource(makePreview(code,"html",true)),250);
   return ()=>clearTimeout(timer);
 },[code]);
 const insert=(pair:string)=>{
   const field=input.current;if(!field)return;
   const {selectionStart:a,selectionEnd:b}=field;
   const current=code[tab];
   setCode({...code,[tab]:current.slice(0,a)+pair[0]+current.slice(a,b)+pair[1]+current.slice(b)});
   requestAnimationFrame(()=>{field.focus();field.setSelectionRange(a+1,b+1);});
 };
 return <section className="rc-width rc-lab" id="playground" aria-labelledby="lab-title">
   <h2 id="lab-title">Playground</h2>
   <p>Edit the code and watch the preview change.</p>
   <div className="rc-experiment">
     <div className="rc-source">
       <div className="rc-lab-bar">{tracks.map(t=><button type="button" key={t.key} aria-pressed={tab===t.key} onClick={()=>setTab(t.key)}>{t.name}</button>)}</div>
       <textarea key={tab} ref={input} aria-label={tab+" code editor"} autoCapitalize="off" autoCorrect="off" spellCheck={false} value={code[tab]} onChange={e=>setCode({...code,[tab]:e.target.value})}/>
       <div className="rc-symbols">{Object.values(inserts).map(pair=><button type="button" key={pair} aria-label={"Insert "+pair} onClick={()=>insert(pair)}>{pair}</button>)}
         <button type="button" onClick={()=>{setCode(starter);setReset(x=>x+1);}}>Reset example</button>
       </div>
     </div>
     <div className="rc-output"><div className="rc-lab-bar"><i/>Live preview</div>
       <iframe key={reset} loading="lazy" title="Live code preview" sandbox="allow-scripts" referrerPolicy="no-referrer" srcDoc={source}/>
     </div>
   </div>
 </section>;
}
