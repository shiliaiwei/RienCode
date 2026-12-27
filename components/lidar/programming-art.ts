// Original, deterministic projected wireframe artwork. Nothing in this scene
// is a live editor, control or external asset.
type Point = [number, number, number];
type Mode = "home" | "courses";
export function paintProgramming(canvas: HTMLCanvasElement, mode: Mode) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const g = ctx;
  const w = canvas.width, h = canvas.height;
  g.setTransform(w / 1000, 0, 0, h / 560, 0, 0);
  g.fillStyle = "#000"; g.fillRect(0, 0, 1000, 560);
  const cyan = "#45e9e8", pale = "#e8ffff", signal = "#00d5c8";
  let seed = 6127;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const project = ([x,y,z]: Point) => {
    const depth = 1 + z * .00035;
    return [500 + (x - z * .36) / depth, 290 + (-y + z * .38 + x * .045) / depth];
  };
  const line = (a: Point,b: Point,color=cyan,alpha=.65,width=1) => {
    const p=project(a),q=project(b);
    g.globalAlpha=alpha;g.strokeStyle=color;g.lineWidth=width;
    g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();
  };
  const dot = (p: Point,color=cyan,alpha=.6,size=1.2) => {
    const q=project(p);g.globalAlpha=alpha;g.fillStyle=color;g.fillRect(q[0],q[1],size,size);
  };
  const terrain = (x:number,z:number) => -125+34*Math.sin(x*.011+z*.008)+19*Math.cos(z*.028-x*.013)+13*Math.sin(x*.038+z*.024);
  for(let j=0;j<40;j++){
    const z=-300+j*16;
    for(let i=0;i<155;i++){
      const x=-620+i*8;
      line([x,terrain(x,z),z],[x+8,terrain(x+8,z),z],cyan,j%5===0?.32:.13);
    }
  }
  for(let i=0;i<17500;i++){
    const x=(rand()-.5)*1250,z=(rand()-.5)*670;
    dot([x,terrain(x,z)+rand()*16,z],i%53===0?signal:cyan,.08+rand()*.5,.55+rand()*1.35);
  }
  function panel(x:number,y:number,z:number,width:number,height:number,kind:number){
    const at=(u:number,v:number,d=0):Point=>[x+u*width,y+v*height,z+d+u*35];
    const shape=(u:number,v:number,a:number,b:number,c=cyan,alpha=.65)=>{
      const path=[at(u,v),at(u+a,v),at(u+a,v+b),at(u,v+b),at(u,v)];
      for(let i=1;i<path.length;i++)line(path[i-1],path[i],c,alpha);
    };
    const corners=[at(0,0),at(1,0),at(1,1),at(0,1)];
    g.globalAlpha=1;g.fillStyle="#031013";g.beginPath();
    corners.forEach((p,i)=>{const q=project(p);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});g.closePath();g.fill();
    for(let i=0;i<4;i++){
      const a=corners[i],b=corners[(i+1)%4];
      line(a,b,pale,.95,1.25);line([a[0],a[1],a[2]+9],[b[0],b[1],b[2]+9],cyan,.48);
      line(a,[a[0],a[1],a[2]+9],cyan,.55);
    }
    line(at(0,.88),at(1,.88),cyan,.6);
    for(let i=0;i<3;i++)dot(at(.05+i*.037,.94),i===0?signal:cyan,.9,2.8);
    if(kind===0){
      for(let i=0;i<12;i++){
        const v=.79-i*.06,u=.1+(i%4)*.046;
        dot(at(.035,v),cyan,.45,1.5);
        line(at(u,v),at(u+.11,v),i%4===0?signal:pale,.85,2);
        line(at(u+.14,v),at(Math.min(.94,u+.24+rand()*.49),v),cyan,.63,1.8);
      }
    } else if(kind===1){
      shape(.07,.53,.86,.27,pale);shape(.10,.57,.35,.18,cyan);
      for(let i=0;i<4;i++)line(at(.51,.72-i*.038),at(.88-i*.04,.72-i*.038),i===0?signal:cyan,.75);
      for(let j=0;j<2;j++)for(let i=0;i<3;i++)shape(.07+i*.29,.29-j*.20,.26,.16,i===1?signal:cyan,.7);
    } else {
      const nodes=[[.15,.22],[.32,.64],[.48,.36],[.64,.72],[.84,.48],[.79,.13]];
      const links=[[0,1],[0,2],[1,2],[1,3],[2,3],[2,4],[2,5],[3,4],[4,5]];
      for(const [a,b] of links)line(at(nodes[a][0],nodes[a][1]),at(nodes[b][0],nodes[b][1]),cyan,.6);
      for(let i=0;i<nodes.length;i++){
        const [u,v]=nodes[i];shape(u-.036,v-.036,.072,.072,i===2?signal:pale,.94);
        dot(at(u,v),i===2?signal:cyan,1,4);
      }
    }
    for(let i=0;i<600;i++)dot(at(rand(),rand()),cyan,.035+rand()*.14,.7);
  }
  if(mode==="home"){
    panel(-352,-35,-145,220,200,0);
    panel(100,-15,-105,218,190,2);
    panel(-150,-45,70,310,254,1);
  }else{
    panel(-245,-55,-160,330,250,0);
    panel(0,-35,-85,295,220,2);
    panel(-75,-73,92,350,270,1);
  }
  for(let i=0;i<8;i++){
    const r=120+i*19;
    for(let j=0;j<100;j++){
      const a=j*Math.PI/50,b=(j+1)*Math.PI/50;
      const p=(t:number):Point=>[r*Math.cos(t),-125,r*Math.sin(t)];
      line(p(a),p(b),i===0?signal:cyan,.32-i*.025);
    }
  }
  g.globalAlpha=1;
}
