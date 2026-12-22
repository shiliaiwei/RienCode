"use client";
import Link from "@/components/LearningLink";
import {ArrowRight} from "@phosphor-icons/react/dist/ssr";
import {useEffect,useRef,type CSSProperties} from "react";
import {tracks,catalog,type Track} from "@/lib/path";

export function CourseArt({track}:{track:Track}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
 const canvas=ref.current!,g=canvas.getContext("2d")!;
 g.clearRect(0,0,900,550);
 let seed=track.name.length*53;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const tint=track.color;
 for(let j=0;j<84;j++){
 g.beginPath();
 for(let x=0;x<905;x+=3){
 const y=314+j*3.5+Math.sin(x*.013+j*.024)*18-(155+32*Math.cos(x*.03+j*.03))*Math.pow(Math.abs((x-450)/450),1.5)*(1-j/100);
 g.lineTo(x,y);
 if(rand()<.62){g.fillStyle=rand()<.32?tint:"#80ffee";g.globalAlpha=rand()*.87;g.fillRect(x,y-15*rand(),2,2)}
 }
 g.strokeStyle=j%4?tint:"#79c9dd";g.globalAlpha=.2;g.stroke()
 }
 for(let i=0;i<800;i++){
 g.globalAlpha=rand()*.7;g.fillStyle=i%3?tint:"#e7ffff";g.fillRect(rand()*900,rand()*485,rand()*3,2);
 }
 for(let j=0;j<7;j++){
 g.beginPath();g.ellipse(450,412+j*4,185+j*18,37+j*4,0,0,Math.PI*2);g.strokeStyle=tint;g.globalAlpha=.83-j*.105;g.lineWidth=2;g.stroke();
 }
 g.globalAlpha=1;
 },[track]);
 return <div className={track.key==="javascript"?"crest js-course":"crest"} style={{"--hue":track.color} as CSSProperties}>
 <canvas ref={ref} width="900" height="550" aria-hidden="true"/>
 <div className="badge3d" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{transform:"translateZ("+(i*1.6)+"px)"}}><img alt="" src={"/logos/"+track.symbol+".svg"}/></i>)}</div></div>
}
export default function Courses(){
 const ref=useRef<HTMLElement>(null);
 useEffect(()=>{
 const root=ref.current!;
 if(!window.IntersectionObserver)return;
 const ob=new IntersectionObserver(([e])=>{if(e.isIntersecting){root.classList.add("appeared");ob.disconnect()}});
 ob.observe(root);return()=>ob.disconnect()
 },[]);
 return <section className="tracks" id="courses" ref={ref}><h2>Courses</h2>
 <div className="course-grid">{tracks.map(t=><Link href={"/courses/"+t.key} key={t.key} className="course-link" aria-label={t.name+", "+catalog(t.key).length+" lessons. Free theory and hands-on practice with sign-in."}>
 <CourseArt track={t}/><div className="course-copy"><h3>{t.name}</h3><p>{t.summary}</p><div><span>{catalog(t.key).length} lessons</span><strong>Free theory <ArrowRight size={19} aria-hidden /></strong></div></div>
 </Link>)}</div></section>
}
