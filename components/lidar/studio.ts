// A first-person surveying scene. Geometry is in world space, with Y up.
// Each vertex contains position, linear tint, opacity and point diameter.
type P=[number,number,number];
const cyan:P=[.06,.89,.91],mint:P=[.6,1,.95],white:P=[.94,.98,1],lime:P=[.77,1,.25],teal:P=[.01,.46,.49],black:P=[0,0,0];
const tau=2*Math.PI;
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const mix=(a:P,b:P,t:number):P=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
export function buildStudio(){
 let seed=8726;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const surface:number[]=[],lines:number[]=[],dots:number[]=[],signal:number[]=[];
 const vertex=(out:number[],v:P,c:P,a:number,size:number)=>out.push(...v,...c,a,size);
 const dot=(v:P,c=cyan,a=.85,size=1.55,active=false)=>vertex(active?signal:dots,v,c,a,size);
 function line(a:P,b:P,c=white,alpha=.65){
   vertex(lines,a,c,alpha,1);vertex(lines,b,c,alpha,1);
 }
 function chain(p:P[],c=white,alpha=.65){
   for(let i=1;i<p.length;i++)line(p[i-1],p[i],c,alpha);
 }
 function quad(a:P,b:P,c:P,d:P,fill=black){
   for(const p of [a,b,c,c,d,a])vertex(surface,p,fill,1,1);
 }
 function grid(f:(u:number,v:number)=>P,n:number,m:number,color:P,alpha:number,fill=black){
   let last:P[]=[];
   for(let i=0;i<=n;i++){
     const row:P[]=[];
     for(let j=0;j<=m;j++){
       const p=f(i/n,j/m);row.push(p);
       if(j)line(row[j-1],p,color,alpha);
       if(i)line(last[j],p,color,alpha);
       if(i&&j)quad(last[j-1],last[j],p,row[j-1],fill);
     }
     last=row;
   }
 }
 // Stratified ridges with a valley in the center. Unequal frequencies break
 // up the silhouette, without creating a flat grid or repeating tree sprites.
 const ridge=(x:number,z:number)=>{
   const m=Math.min(1,Math.abs(x)/6);
   const p=(x:number)=>Math.exp(-x*x);
   const mountain=2.3*p((x+9+.28*z)/3.4)+2.8*p((x-8-.16*z)/3.3)+1.4*p((x+15)/3);
   const detail=.28*Math.sin(x*1.3+z*.61)+.16*Math.sin(z*1.88-x*2.5)+.072*Math.sin(5*x+z*3.8)+.04*Math.cos(x*11+z*8);
   return -3.3+(.8+mountain+detail)*m*(1.1-.064*(z+9))+.43*Math.sin(z*.53+x*.28);
 };
 const ground=(x:number,z:number,dy=0):P=>[x,ridge(x,z)+dy,z];
 for(let j=0;j<90;j++){
   const z=-9+j*.152;
   let prev=ground(-17,z);
   for(let i=1;i<=380;i++){
     const x=i*34/380-17,q=ground(x,z);
     line(prev,q,cyan,j%6===0?.4:.135);prev=q;
   }
 }
 for(let i=0;i<74000;i++){
   const x=random()*34-17,z=random()*13.5-9,t=random();
   dot(ground(x,z,t*t*.17),random()<.04?mint:cyan,.18+random()*.68,.65+random()*1.42);
 }
 for(let i=0;i<1950;i++){
   const x=random()*32-16,z=random()*11-8.8;
   if(Math.abs(x)<3.8||Math.sin(1.9*x-z*1.2)<-.55)continue;
   const h=.16+random()**2*.98,base=ground(x,z);
   const highlight=random()<.054;
   for(let j=0;j<39;j++){
     const t=random(),a=random()*tau,r=(1-t)*(.095+random()*.22)*h;
     dot([base[0]+r*Math.cos(a),base[1]+t*h,base[2]+r*Math.sin(a)],highlight?lime:cyan,.21+random()*.65,.69+random()*1.35);
   }
 }
 // Transmission structures, braces and cable catenaries.
 function tower(x:number,z:number,h:number){
   const y=ridge(x,z)-.1;
   const at=(u:number,v:number,d=0):P=>[x+u*h,y+v*h,z+d*h];
   const anchors:P[]=[];
   for(const k of [-1,1]){
     for(const s of [-1,1]){
       const side=(step:number,sign:number,face:number)=>{
         const v=step/11,w=.022+.135*(1-v)**2;
         return at(sign*w,v,face*w*.74);
       };
       for(let j=0;j<11;j++){
         const a=side(j,s,k),b=side(j+1,s,k);
         line(a,b,white,.88);line(a,side(j+1,-s,k),white,.49);
         line(a,side(j+1,s,-k),white,.36);line(a,side(j,-s,k),white,.4);
       }
     }
     for(let j=0;j<3;j++){
       const v=.59+j*.16,w=(.205-j*.03)*k;
       const tip=at(w,v);
       chain([at(0,v+.09),tip,at(0,v-.012)],white,.91);
       for(let i=1;i<6;i++)line(at(w*i/6,v),at(w*(i-1)/6,v+.09*(1-(i-1)/6)),white,.62);
       const end=at(w,v-.05);line(tip,end,white,.9);dot(end,lime,1,2,true);anchors.push(end);
     }
   }
   dot(at(0,1),lime,1,3,true);return anchors;
 }
 for(const s of [-1,1]){
   const towers=[tower(s*12,-2,3.3),tower(s*(s<0?7.55:8.8),-3.2,s<0?3.45:2.8),tower(s*4.8,-6,1.85)];
   for(let j=1;j<towers.length;j++)towers[j].forEach((to,k)=>{
     let a=towers[j-1][k];
     for(let i=1;i<=28;i++){const b=mix(towers[j-1][k],to,i/28);b[1]-=.49*Math.sin(i*Math.PI/28);line(a,b,white,.41);a=b;}
   });
 }
 // A pipeline winding in from each side, with segmented flanges and footings.
 for(const s of [-1,1]){
   const pipe=(t:number,u:number,r=.207):P=>[s*(3.2+t*11),-.81-.63*t+.16*Math.sin(t*7)+r*Math.sin(tau*u),-2.1+t*5.6+r*Math.cos(tau*u)];
   grid((t,u)=>pipe(t,u),118,16,white,.36);
   for(let i=1;i<11;i++){
     const t=i/11;
     grid((v,u)=>pipe(t+.01*v,u,.247),3,24,i%4===0?lime:white,.68);
     const a=pipe(t,.75);
     for(const side of [-1,1])for(const j of [0,1]){
       const x=a[0]+side*.105,z=a[2]+(j-.5)*.38;
       chain([[x,a[1],z],[x,-3,z],[x-side*.21,a[1],z]],white,.38);
     }
   }
 }
 // Machined clamshell, rounded rails and recessed keys.
 function panel(center:P,w:number,h:number,r:number,up:P,normal:P,depth:number,edge:P,alpha:number,fill:P=black){
   const at=(x:number,y:number,d:number):P=>[center[0]+x,center[1]+y*up[1]+d*normal[1],center[2]+y*up[2]+d*normal[2]];
   const ring=(d:number)=>{
     const a:P[]=[];
     for(let j=0;j<4;j++)for(let k=0;k<=5;k++){
       const t=(j+k/5)*tau/4;
       a.push(at((j===0||j===3?1:-1)*(w/2-r)+Math.cos(t)*r,(j<2?1:-1)*(h/2-r)+Math.sin(t)*r,d));
     }
     a.push(a[0]);return a;
   };
   const top=ring(0),bottom=ring(-depth);
   chain(top,edge,alpha);chain(bottom,edge,alpha*.72);
   for(let i=1;i<top.length;i++){
     quad(center,top[i-1],top[i],center,fill);
     quad(top[i-1],bottom[i-1],bottom[i],top[i],fill);
     if(i%3===0)line(top[i],bottom[i],edge,alpha*.65);
   }
 }
 const up:P=[0,.9798,-.2],normal:P=[0,.2,.9798];
 const screen=(x:number,y:number,d=.022):P=>[x,y*.9798+d*.2,-1.82-y*.2+d*.9798];
 panel(screen(0,2.18,0),7.32,4.36,.19,up,normal,.098,white,.99);
 panel(screen(0,2.18,.017),7.1,4.13,.118,up,normal,.01,cyan,.62,[.001,.012,.015]);
 dot(screen(0,4.29,.04),lime,1,2.4,true);
 // The display is itself a moving-looking point survey, with no UI or lettering.
 for(let j=0;j<54;j++){
   const at=(t:number)=>{
     const x=6.98*(t-.5),v=j/53;
     const wave=Math.sin(x*1.63+v*4)*.48+Math.cos(x*2.7-v*3.8)*.23;
     const y=1.92+wave*(.39+v)+1.65*(v-.5)+.28*Math.sin(4.6*v+x);
     return screen(x,y,.038);
   };
   let a=at(0);
   for(let i=1;i<=138;i++){
     const b=at(i/138);
     line(a,b,j%13===0?lime:cyan,j%13===0?.73:.2+j/210);
     if(random()<.62)dot(b,j%13===0?lime:cyan,.45+random()*.55,1+random()*.97);
     if(random()<.26){const p=at((i-random())/138);p[1]+=(random()-.5)*1.5;dot(p,mint,random()*.72,1.5);}
     a=b;
   }
 }
 const vertical:P=[0,0,-1],top:P=[0,1,0];
 panel([0,0,.36],7.34,4.46,.19,vertical,top,.145,white,1,[.008,.017,.02]);
 panel([0,.02,-.374],6.54,2.54,.09,vertical,top,.02,white,.6);
 panel([0,.032,1.693],2.7,1.47,.068,vertical,top,.019,white,.58);
 for(let row=0;row<6;row++){
   const n=row===5?9:14;
   for(let i=0;i<n;i++){
     const w=row===5&&i===4?2.64:.414;
     const x=row!==5?(i-6.5)*.458:i===4?0:(i<4?-1:1)*(1.57+(Math.abs(i-4)-1)*.458);
     const z=-1.414+row*.416;
     panel([x,.08,z],w,.365,.052,vertical,top,.048,row===5&&i===4?lime:white,.78,[.017,.03,.036]);
     if(row<5)line([x-.036,.09,z],[x+.036,.09,z],row===0?lime:mint,.8);
   }
 }
 for(const s of [-1,1])for(let i=0;i<5;i++)for(let j=0;j<51;j++)dot([s*(3.34+i*.047),.045,-1.55+j*.046],white,.51,1.14);
 // Continuous sections through the forearm, wrist, metacarpals and knuckles.
 // Radii change at each joint. Each finger has an independent curved centerline.
 function limb(sign:number,sections:number[][],n:number,m:number,col:P,opacity:number,cloth=false){
   const point=(u:number,t:number):P=>{
     const a=u*(sections.length-1),j=Math.min(sections.length-2,Math.floor(a)),v=a-j;
     const [x,y,z,w,h]=sections[j].map((x,k)=>lerp(x,sections[j+1][k],v));
     const angle=t*tau,r=cloth?1+.031*Math.sin(5*angle+3*u)+.019*Math.sin(23*u+angle):1;
     return [sign*(x+w*r*Math.cos(angle)),y+h*r*Math.sin(angle),z-.21*w*Math.cos(angle)];
   };
   grid(point,n,m,col,opacity,cloth?[.004,.017,.02]:[.02,.025,.028]);
   for(let i=0;i<n*m*1.36;i++)dot(point(random(),random()),col,random()*.52,1.12);
 }
 for(const s of [-1,1]){
   const extra=s>0?.22:0;
   limb(s,[[1.45,.43,1.22,.418,.218],[1.68,.39,1.72,.437,.23],[2.02,.31,2.4,.52,.293],[2.65,.18,3.55,.62,.39],[3.58,-.05,5.1,.79,.46],[4.95,-.31,7.2,.95,.56]],34,26,mint,.43,true);
   limb(s,[[1.53,.4,1.48,.474,.26],[1.59,.4,1.58,.5,.28],[1.78,.38,1.97,.54,.3]],8,34,white,.64,true);
   for(const d of [0,.055])limb(s,[[1.67+d,.4,1.73+d*2,.524,.295],[1.69+d,.4,1.765+d*2,.528,.295]],1,36,lime,.98);
   limb(s,[[1.7,.39,1.75,.413,.205],[1.43,.455,1.24,.416,.208],[1.29,.51,.91,.518,.224],[1.23,.54,.54,.61,.24],[1.26,.534,.37,.584,.208],[1.25,.51,.29,.54,.141]],16,24,white,.64);
   for(let j=0;j<4;j++){
     const x=.815+j*.295,dx=[-.22,-.08,.065,.18][j],end=[-.96,-1.24,-1.04,-.59][j]+extra;
     const width=[.149,.145,.136,.116][j],lift=(s===1?j===1:j===0)?.14:0;
     const f=(t:number,y:number,r:number)=>[x+dx*t,y,lerp(.39,end,t),width*r,width*r*.96];
     limb(s,[f(0,.53,1.07),f(.2,.59,1),f(.47,.563+lift,.86),f(.57,.508+lift,.94),f(.8,.343+lift,.78),f(.98,.18+lift,.69),f(1.03,.16+lift,.48),f(1.065,.15+lift,.038)],17,11,white,.64);
   }
   limb(s,[[1.08,.44,1.1,.23,.174],[.82,.36,.94,.212,.164],[.62,.29,.82,.189,.149],[.47,.226,.77,.174,.126],[.3,.195,.678,.154,.104],[.26,.19,.62,.118,.092],[.24,.18,.564,.03,.04]],15,13,white,.66);
 }
 return {surface:new Float32Array(surface),lines:new Float32Array(lines),dots:new Float32Array(dots),signal:new Float32Array(signal)};
}
