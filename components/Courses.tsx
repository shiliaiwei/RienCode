"use client";
import ProgrammingArt from "./ProgrammingArt";
import { drawOrbit } from "./lidar/orbits";
import Link from "@/components/LearningLink";
import { useEffect, useRef, type CSSProperties } from "react";
import { tracks, catalog, type Track } from "@/lib/path";

export function CourseArt({ track }: { track: Track }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const tint = track.color, cx = 450, cy = 275;
    let seed = track.name.length * 53;
    const rand = () => ((seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    g.clearRect(0,0,900,550);
    const haze = g.createRadialGradient(cx,cy,60,cx,cy,330);
    haze.addColorStop(0,tint+"20"); haze.addColorStop(.54,tint+"19"); haze.addColorStop(1,tint+"00");
    g.fillStyle=haze;g.fillRect(0,0,900,550);
    // Several fine orbital contours and a flowing, ember-like outer ring.
    for(let j=0;j<6;j++){
      g.beginPath();g.ellipse(cx,cy,181+j*11,181+j*11,-.09,0,Math.PI*2);
      g.globalAlpha=.48-j*.065;g.strokeStyle=tint;g.lineWidth=j===0?2.5:1;g.stroke();
    }
    for(let j=0;j<125;j++){
      let a=j/125*Math.PI*2; const span=.026+rand()*.13,r=195+rand()*31;
      g.beginPath();g.arc(cx,cy,r,a,a+span);g.strokeStyle=j%8===0?"#f7fcff":tint;
      g.globalAlpha=.18+rand()*.68;g.lineWidth=rand()*3.5+.4;g.stroke();
    }
    for(let i=0;i<1800;i++){
      const a=rand()*Math.PI*2, spike=Math.pow(rand(),4)*120, r=197+(rand()-.5)*25+spike;
      const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
      g.globalAlpha=(.15+rand()*.75)*(1-spike/140);g.fillStyle=i%11===0?"#fff5cf":tint;
      const size=rand()*2.4+.45;g.fillRect(x,y,size,size);
    }
    g.globalAlpha=1;
  },[track]);
  return <div className={track.key==="javascript"?"crest js-course":"crest"} style={{"--hue":track.color} as CSSProperties}>
    <canvas ref={ref} width="900" height="550" aria-hidden="true"/>
    <div className="badge3d" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{transform:"translateZ("+(i*1.6)+"px)"}}><img alt="" src={"/logos/"+track.symbol+".svg"}/></i>)}</div>
  </div>;
}

function Surface({kind}:{kind:number}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{if(ref.current)return drawOrbit(ref.current,kind);},[kind]);
  return <canvas ref={ref} className="rc-orbit" width="800" height="438" aria-hidden="true"/>;
}
export default function Courses() {
  return <section className="rc-width rc-home-paths" id="courses" aria-labelledby="courses-heading">
    <div className="rc-course-intro"><h2 id="courses-heading">Courses</h2><ProgrammingArt mode="home" /></div>
    <div className="rc-home-paths-grid">{tracks.map((track,i)=><Link href={"/courses/"+track.key} key={track.key} className="rc-path-card">
      <Surface kind={i}/>
      <div className="rc-path-copy">
        <h3>{track.name}</h3><p>{track.summary}</p>
        <div><span>{catalog(track.key).length} lessons</span><strong>Learn</strong></div>
      </div>
    </Link>)}</div>
  </section>;
}
