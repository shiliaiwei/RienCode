// Orthographic projections of three different 3D surfaces. Symbols are
// deliberately kept in the page controls rather than baked into the mesh.
export function drawOrbit(canvas:HTMLCanvasElement,kind:number){
 const g=canvas.getContext("2d");
 if(!g)return;
 const tau=Math.PI*2;
 const tones=["#49ece4","#f1ffff","#c0fa5e"];
 const accent=tones[kind];
 const parent=canvas.closest("a")!;
 const reduce=matchMedia("(prefers-reduced-motion: reduce)");
 let angle=0,frame=0,seed=1;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function draw(){
   if(!g)return;
   seed=44;
   g.clearRect(0,0,800,438);
   const c=Math.cos(angle),s=Math.sin(angle);
   function project(x:number,y:number,z:number){
     const u=c*x-s*z,v=s*x+c*z;
     return [400+u,215+y*.87+v*.493,v*.87-y*.493];
   }
   function line(a:number[],b:number[],col:string,alpha:number,w=1){
     g!.strokeStyle=col;g!.lineWidth=w;g!.globalAlpha=alpha;g!.beginPath();g!.moveTo(a[0],a[1]);g!.lineTo(b[0],b[1]);g!.stroke();
   }
   const dot=(p:number[],col:string,a:number,size:number)=>{g!.fillStyle=col;g!.globalAlpha=a;g!.fillRect(p[0],p[1],size,size);};
   for(let i=0;i<4800;i++){
     const t=tau*rand(),r=200+rand()**2*260;
     const p=project(r*Math.cos(t),64+Math.sin(t*4+r*.015)*27+(rand()-.5)*65,r*Math.sin(t));
     dot(p,i%19===0?"#bcff4c":"#34efef",rand()*.65,rand()*2.25+.7);
   }
   for(let i=0;i<8;i++){
     const radius=219+i*14;let prev:number[]=[];
     for(let k=0;k<=180;k++){
       const t=k*tau/180;
       const p=project(radius*Math.cos(t),66+Math.sin(t*4+radius*.015)*27,radius*Math.sin(t));
       if(k)line(prev,p,"#21c1c2",.38-i*.032);
       prev=p;
     }
   }
   function surface(u:number,v:number){
     const a=tau*u,b=tau*v;
     if(kind===0){
       // Four layers of a hyperbolic surface.
       const x=(u-.5)*270,z=(v-.5)*241;
       return project(x*.81-z*.59,((x*x-z*z)*.0026)-87,x*.59+z*.81);
     }
     if(kind===1){
       const r=129+46*Math.cos(b),h=46*Math.sin(b);
       const x=r*Math.cos(a),y=r*Math.sin(a);
       return project(x*.88-y*.47,y*.88+x*.47,h+.54*y);
     }
     const r=118+51*Math.cos(3*a)+25*Math.cos(b);
     return project(r*Math.cos(2*a),51*Math.sin(3*a)+29*Math.sin(b),r*Math.sin(2*a));
   }
   const n=[27,66,152][kind],m=kind===0?24:21;
   for(let l=0;l<(kind===0?4:1);l++){
     const at=(u:number,v:number)=>{
       const p=surface(u,v);p[1]+=l*48;return p;
     };
     for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
       const p=at(i/n,j/m),a=Math.min(.91,Math.max(.14,.54+p[2]/420));
       const col=(i%13===0&&kind===0)||j===0?"#f4ffff":accent;
       if(i)line(at((i-1)/n,j/m),p,col,a,1.23);
       if(j)line(at(i/n,(j-1)/m),p,col,a*.83,1.1);
       if(rand()<.7)dot(p,rand()<.32?"#baff54":"#ecffff",a,rand()*2.55+.7);
     }
   }
   g.globalAlpha=1;
 }
 const spin=()=>{angle+=.012;draw();frame=requestAnimationFrame(spin);};
 const enter=()=>{if(!frame&&!reduce.matches)spin();};
 const leave=()=>{cancelAnimationFrame(frame);frame=0;};
 draw();
 parent.addEventListener("pointerenter",enter);parent.addEventListener("pointerleave",leave);
 parent.addEventListener("focus",enter);parent.addEventListener("blur",leave);
 return ()=>{leave();parent.removeEventListener("pointerenter",enter);parent.removeEventListener("pointerleave",leave);parent.removeEventListener("focus",enter);parent.removeEventListener("blur",leave);};
}

export function drawContours(canvas:HTMLCanvasElement){
 const g=canvas.getContext("2d");
 if(!g)return;
 const paint=()=>{
   const {clientWidth:w,clientHeight:h}=canvas,ratio=Math.min(devicePixelRatio||1,2);
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);g.setTransform(ratio,0,0,ratio,0,0);
   const height=(x:number,t:number)=>h*(.67+.52*t+.23*Math.sin(7*x+t*2)-.12*Math.cos(13*x-2*t)-.12*Math.cos(5*x+t*4)-.22*Math.exp(-((x-.78)**2)/.012));
   g.lineWidth=.68;
   for(let j=0;j<27;j++){
     g.strokeStyle=j%7===0?"#51f9f58c":"#1ab6b154";
     g.beginPath();
     for(let i=0;i<=390;i++)g.lineTo(w*i/390,height(i/390,j/27));
     g.stroke();
   }
   let seed=709;
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   for(let i=0;i<4*w;i++){
     const x=random(),t=random(),y=height(x,t)+(random()-.5)*h*.36;
     g.fillStyle=i%29===0?"#c6ff6f":"#38f4e9";
     g.globalAlpha=random()*.78;g.fillRect(x*w,y,1.2,1.2);
   }
   g.globalAlpha=1;
 };
 const observer=new ResizeObserver(paint);observer.observe(canvas);
 return ()=>observer.disconnect();
}
