/** Original procedural LiDAR digital twin. World units are intentionally abstract. */
type Vec = [number, number, number];
type RGB = [number, number, number];
type Data = number[];
const TAU = Math.PI * 2;
const X = 8.6, Z = 5.4, BASE = -1.25;
const teal: RGB = [.08, .62, .65], cyan: RGB = [.16, .86, .94], white: RGB = [.77, .92, .95], lime: RGB = [.74, 1, .23];
let seed = 174021;
function rand() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
function mix(a: RGB, b: RGB, t: number): RGB { return a.map((v, i) => v + (b[i] - v) * t) as RGB; }
function river(z: number) { return -z * .83 + Math.sin(z * .86) * .67; }
function hash(x: number, z: number) { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123; return v - Math.floor(v); }
function noise(x: number, z: number) {
  const i = Math.floor(x), j = Math.floor(z), tx = x-i, tz=z-j;
  const u = tx*tx*(3-2*tx), v=tz*tz*(3-2*tz);
  return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;
}
function bumps(x: number, z: number) {
  let a=0, f=.55, amp=1;
  for (let i=0; i<5; i++) { a += (noise(x*f+17,z*f-9)-.5)*amp; f*=2.15;amp*=.49; }
  return a;
}
export function height(x: number, z: number) {
  const d=Math.abs(x-river(z)), valley=1-Math.exp(-d*d/2.5);
  const peaks=2.6*Math.exp(-((x-5.4)**2/8+(z+3.9)**2/3.2))+
    2.25*Math.exp(-((x+5.1)**2/11+(z+2.3)**2/4.2))+
    1.4*Math.exp(-((x-5.8)**2/5+(z-2.5)**2/7))+
    1.05*Math.exp(-((x+6.8)**2/8+(z-3.8)**2/4));
  return .10 + .06*Math.sin(z*1.9) + valley*(.33+peaks+1.45*bumps(x,z)+.24*Math.sin(x*1.2+z*.7));
}
function vert(out: Data, p: Vec, c: RGB, alpha=1, size=1) { out.push(...p,...c,alpha,size); }
function seg(out: Data,a: Vec,b: Vec,c: RGB,al=.65) { vert(out,a,c,al);vert(out,b,c,al); }
function tri(out: Data,a: Vec,b: Vec,c: Vec) { const black: RGB=[0,0,0];vert(out,a,black,1);vert(out,b,black,1);vert(out,c,black,1); }
function top(x: number,z: number, extra=.025): Vec { return [x,height(x,z)+extra,z]; }
function add(a: Vec,b: Vec):Vec { return [a[0]+b[0],a[1]+b[1],a[2]+b[2]]; }

export function buildTerrain() {
  seed=174021;
  const surface: Data=[], lines: Data=[], dots: Data=[], signal: Data=[];
  // Opaque black surfaces provide proper hidden-line and point-cloud occlusion.
  const nx=160,nz=100;
  for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){
    const x=-X+2*X*i/nx,z=-Z+2*Z*j/nz, dx=2*X/nx,dz=2*Z/nz;
    const a=top(x,z,-.018),b=top(x+dx,z,-.018),c=top(x+dx,z+dz,-.018),d=top(x,z+dz,-.018);
    tri(surface,a,b,c);tri(surface,a,c,d);
  }
  const bounds: [Vec,Vec][] = [
    [[-X,0,-Z],[X,0,-Z]],[[X,0,-Z],[X,0,Z]],[[X,0,Z],[-X,0,Z]],[[-X,0,Z],[-X,0,-Z]],
  ];
  for (const [a,b] of bounds) {
    let prev: Vec | null=null; const steps=160;
    for(let i=0;i<=steps;i++){
      const t=i/steps, x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t,p=top(x,z);
      if(prev){
        const u: Vec=[prev[0],BASE,prev[2]],v: Vec=[x,BASE,z];
        tri(surface,prev,u,v);tri(surface,prev,v,p);
        seg(lines,prev,p,cyan,.6);seg(lines,u,v,teal,.45);
        // Cutaway strata follow the surface instead of forming a flat outline.
        for(let k=1;k<=12;k++){
          const f=k/13;
          seg(lines,[prev[0],BASE+(prev[1]-BASE)*f,prev[2]],[x,BASE+(p[1]-BASE)*f,z],teal,.13+.18*f);
        }
      }
      prev=p;
    }
  }
  // True horizontal elevation contours via marching squares.
  const stepsX=145,stepsZ=91,dx=2*X/stepsX,dz=2*Z/stepsZ;
  const grid=Array.from({length:stepsX+1},(_,i)=>Array.from({length:stepsZ+1},(_,j)=>top(-X+i*dx,-Z+j*dz,0)));
  for (let level=.16;level<3.4;level+=.095) {
    for(let i=0;i<stepsX;i++)for(let j=0;j<stepsZ;j++){
      const corners=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]];
      const hits: Vec[]=[];
      for(let k=0;k<4;k++){
        const a=corners[k],b=corners[(k+1)%4];
        if((a[1]<level)===(b[1]<level))continue;
        const t=(level-a[1])/(b[1]-a[1]);
        hits.push([a[0]+(b[0]-a[0])*t,level+.032,a[2]+(b[2]-a[2])*t]);
      }
      for(let k=0;k+1<hits.length;k+=2)seg(lines,hits[k],hits[k+1],mix(teal,cyan,level/4),.22);
    }
  }
  for(let i=0;i<104000;i++){
    const x=(rand()*2-1)*X,z=(rand()*2-1)*Z,h=height(x,z);
    const n=rand(), ridge=Math.min(1,Math.abs(height(x+.06,z)-h)*9);
    const c=mix(teal,cyan,Math.min(1,.1+ridge+.25*n+h*.10));
    vert(dots,[x,h+.025+rand()*.032,z],c,.19+n*.55,.6+rand()*.65);
  }
  // Scatter conifer point clusters on hillsides; cleared utility corridor follows the valley.
  for(let i=0;i<4800;i++){
    const x=(rand()*2-1)*X,z=(rand()*2-1)*Z;
    const d=Math.abs(x-river(z)); if(d<.78||noise(x*.48,z*.48)<.26)continue;
    const h=height(x,z), tall=.17+rand()*.37, radius=tall*.27;
    const green= Math.abs(z+.1)<.8 && d<2.3 && x>1;
    const color=green?mix(teal,lime,.62):mix(teal,cyan,.23+rand()*.3);
    for(let k=0;k<25;k++){
      const f=rand(),a=rand()*TAU,r=radius*(1-f)*Math.sqrt(rand());
      vert(dots,[x+Math.cos(a)*r,h+tall*f,z+Math.sin(a)*r],color,.28+rand()*.66,.65+rand()*.65);
    }
    vert(dots,[x,h+tall,z],green?lime:cyan,.8,1.25);
  }
  // Winding river: paired narrow luminous survey lines and point samples.
  for(let i=1;i<=260;i++){
    const z=-Z+2*Z*i/260, old=-Z+2*Z*(i-1)/260;
    for(let j=-2;j<=2;j++){
      const offset=j*.07-.46;
      seg(lines,top(river(old)+offset,old,.045),top(river(z)+offset,z,.045),cyan,j===0?.8:.32);
    }
  }
  // Pipe follows the full utility corridor, with longitudinal ribs, circumferential flanges,
  // repeated support frames and elevated centerline.
  function center(z: number):Vec { const x=river(z)+.55;return [x,height(x,z)+.43,z]; }
  function pipe(z:number,a:number,r=.126):Vec {
    const p=center(z); const dx=(center(z+.01)[0]-center(z-.01)[0])/.02;
    const n=1/Math.hypot(1,dx);
    return [p[0]+Math.cos(a)*r*n,p[1]+Math.sin(a)*r,p[2]-Math.cos(a)*r*dx*n];
  }
  for(let i=1;i<=250;i++){
    const z=-Z+.15+(2*Z-.3)*i/250, old=-Z+.15+(2*Z-.3)*(i-1)/250;
    for(let k=0;k<12;k++)seg(lines,pipe(old,k*TAU/12),pipe(z,k*TAU/12),white,.69);
    if(i%3===0)for(let k=0;k<16;k++)seg(lines,pipe(z,k*TAU/16),pipe(z,(k+1)*TAU/16),white,.45);
    if(i%4===0)vert(signal,pipe(z,Math.PI*.5,.137),lime,.95,2.1);
  }
  for(let z=-Z+.55;z<Z;z+=.93){
    for(let j=-1;j<=1;j++)for(let k=0;k<24;k++){
      const a=k*TAU/24,b=(k+1)*TAU/24;
      seg(lines,pipe(z+j*.035,a,.17),pipe(z+j*.035,b,.17),white,.9);
    }
    const p=center(z), q=top(p[0],p[2]); 
    for(const s of [-1,1]){
      const a:Vec=[p[0]+s*.21,q[1],z],b:Vec=[p[0]+s*.21,p[1]-.11,z],c:Vec=[p[0]+s*.31,q[1],z+.29];
      seg(lines,a,b,white,.8);seg(lines,b,c,white,.65);seg(lines,a,c,white,.55);
    }
    seg(lines,[p[0]-.21,p[1]-.11,z],[p[0]+.21,p[1]-.11,z],white,.9);
  }
  // Lattice transmission towers, crossarms, insulators and catenary cables.
  function tower(x:number,z:number,h:number): Vec[] {
    const ground=height(x,z), origin:Vec=[x,ground,z];
    const widths=[.35,.26,.17,.11,.105];
    const rings:Vec[][]=widths.map((r,i)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,b])=>add(origin,[a,h*i/4,b])));
    for(let i=0;i<rings.length;i++){
      for(let k=0;k<4;k++){
        seg(lines,rings[i][k],rings[i][(k+1)%4],white,.91);
        if(i>0){seg(lines,rings[i-1][k],rings[i][k],white,.95);seg(lines,rings[i-1][k],rings[i][(k+1)%4],white,.75);seg(lines,rings[i-1][(k+1)%4],rings[i][k],white,.64);}
      }
    }
    const anchors:Vec[]=[];
    for(let i=0;i<3;i++){
      const y=h*(.63+i*.16),w=.58-i*.085;
      for(const s of [-1,1]){
        const p=add(origin,[s*w,y,0]);anchors.push(add(p,[0,-.10,0]));
        seg(lines,add(origin,[0,y,0]),p,white,.96);
        seg(lines,p,add(origin,[0,y+.19,0]),white,.76);seg(lines,p,add(origin,[0,y-.15,0]),white,.76);
        seg(lines,p,add(p,[0,-.1,0]),white,.85);
      }
    }
    vert(signal,add(origin,[0,h+.03,0]),lime,1,3.2);
    return anchors;
  }
  const towers=[tower(-5.3,3.3,2.25),tower(-2.9,.85,1.85),tower(.15,-2.2,1.7),tower(3.15,-4.42,1.4)];
  for(let i=0;i<towers.length-1;i++)for(let k=0;k<towers[i].length;k++){
    const a=towers[i][k],b=towers[i+1][k];let last=a;
    for(let j=1;j<=32;j++){const t=j/32;const p:Vec=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-.62*Math.sin(Math.PI*t),a[2]+(b[2]-a[2])*t];seg(lines,last,p,white,.63);last=p;}
  }
  // Survey frame; unobtrusive corner points rather than UI controls.
  const high=3.8, frame:RGB=[.18,.61,.65];
  for(const [a,b] of bounds){
    const lo:Vec=[a[0],BASE,a[2]],hi:Vec=[a[0],high,a[2]],hb:Vec=[b[0],high,b[2]];
    seg(lines,lo,hi,frame,.23);seg(lines,hi,hb,frame,.24);
    vert(dots,hi,cyan,.87,2.6);vert(dots,lo,cyan,.7,2.6);
  }
  // Two survey beacons with projected scan cones and radial field rings.
  for (const [x,z] of [[2.35,1.82],[-5.8,-2.6]]) {
    const p=top(x,z), apex=add(p,[0,.9,0]);
    seg(lines,p,apex,white,.88);
    for(let i=0;i<40;i++){
      const a=i*TAU/40,b=(i+1)*TAU/40;
      for(const r of [.23,.43,.68])seg(lines,top(x+Math.cos(a)*r,z+Math.sin(a)*r,.07),top(x+Math.cos(b)*r,z+Math.sin(b)*r,.07),cyan,.35);
      if(i%4===0)seg(lines,apex,top(x+Math.cos(a)*.68,z+Math.sin(a)*.68,.07),cyan,.17);
    }
    vert(signal,apex,lime,1,3);
  }
  return {surface:new Float32Array(surface),lines:new Float32Array(lines),dots:new Float32Array(dots),signal:new Float32Array(signal)};
}

export function startTerrain(canvas: HTMLCanvasElement, host: HTMLElement, studio?: () => ReturnType<typeof buildTerrain>) {
  const gl = canvas.getContext("webgl", {alpha:false,antialias:true,preserveDrawingBuffer:true});
  if (!gl) { console.warn("LiDAR: WebGL unavailable"); return null; }
  const vertex=`
    attribute vec3 aPosition; attribute vec3 aColor; attribute float aAlpha; attribute float aSize;
    uniform vec3 uRight,uUp,uForward; uniform vec2 uScale; uniform vec2 uPointer; uniform float uOffset,uDensity;
    uniform float uDpr,uTime,uPulse,uMotion,uPoint,uSignal;
    varying vec3 vColor; varying float vAlpha;
    void main(){
      vec3 p=aPosition-vec3(0.0,0.72,0.0);
      ${studio?`
      // Restrict the keypress deformation to the fingers above the key caps.
      // The heel of the hand stays planted while the fingertips lower.
      float fingers = smoothstep(.092,.125,aPosition.y) *
          (1.0-smoothstep(-.48,.32,aPosition.z)) *
          (1.0-smoothstep(1.82,2.04,abs(aPosition.x))) *
          smoothstep(-1.63,-1.36,aPosition.z);
      float press=max(0.0,sin(5.5*uTime+floor((aPosition.x+.1)*3.4)*1.8));
      p.y-=.046*fingers*press*press*press*uMotion;
      `:""}
      vec2 screen=vec2(dot(p,uRight)/uScale.x,(dot(p,uUp)-uOffset)/uScale.y);
      float depth=dot(p,uForward);
      float perspective=${studio?"1.0 + depth*.037":"1.0"};
      gl_Position=vec4(screen,depth/32.0,perspective);
      screen/=perspective;
      float dx=(aPosition.x-mix(-10.0,10.0,fract(uTime*.10)))*1.25;float sweep=exp(-dx*dx)*uMotion;
      float near=exp(-dot((screen-uPointer)*vec2(1.0,0.72),(screen-uPointer)*vec2(1.0,0.72))*15.0);
      float delta=(length((screen-uPointer)*vec2(1.0,.8))-uPulse)*32.0;float ring=exp(-delta*delta)*max(0.0,1.0-uPulse/1.4)*uMotion;
      float twinkle=.5+.5*sin(uTime*2.7+aPosition.z*9.0+aPosition.x*6.0);
      vColor=aColor*(1.0+sweep*.8+near*.36+ring*1.25+uSignal*twinkle*.65);
      vAlpha=aAlpha*(1.0+uPoint*sweep*.9+uPoint*ring*.8)*mix(1.0,uDensity,uPoint*(1.0-uSignal));
      gl_PointSize=clamp(aSize*uDpr*(1.0+uPoint*(sweep*.45+ring*.50)+uSignal*twinkle*.26),1.0,8.0);
    }`;
  const frag=`
    precision mediump float; varying vec3 vColor; varying float vAlpha;
    uniform highp float uPoint;
    void main(){float a=vAlpha; if(uPoint>0.5){float r=length(gl_PointCoord-vec2(.5));a*=1.0-smoothstep(.18,.5,r);if(a<.015)discard;} gl_FragColor=vec4(vColor,min(a,1.0));}
  `;
  const compile=(type:number,src:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn("LiDAR shader:",gl.getShaderInfoLog(s));gl.deleteShader(s);return null;}return s;};
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,frag);
  if(!vs||!fs)return null;
  const program=gl.createProgram()!;gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){console.warn("LiDAR program:",gl.getProgramInfoLog(program));return null;}
  gl.useProgram(program);
  const attrs=["aPosition","aColor","aAlpha","aSize"].map(n=>gl.getAttribLocation(program,n));
  const names=["uRight","uUp","uForward","uScale","uPointer","uDpr","uTime","uPulse","uMotion","uPoint","uSignal","uOffset","uDensity"];
  const u=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(program,n)]));
  const data=studio ? studio() : buildTerrain();
  const buffers=Object.entries(data).map(([name,array])=>{const b=gl.createBuffer()!;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,array,gl.STATIC_DRAW);return {name,b,count:array.length/8};});
  const drawBuffer=(item:typeof buffers[number],mode:number,point:number,signal:number)=>{
    gl.bindBuffer(gl.ARRAY_BUFFER,item.b);
    [3,3,1,1].forEach((n,i)=>{gl.enableVertexAttribArray(attrs[i]);gl.vertexAttribPointer(attrs[i],n,gl.FLOAT,false,32,[0,12,24,28][i]);});
    gl.uniform1f(u.uPoint,point);gl.uniform1f(u.uSignal,signal);gl.drawArrays(mode,0,item.count);
  };
  gl.clearColor(0,0,0,1);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  let raf=0, lastDraw=0, visible=true, lost=false, dpr=1, aspect=1, width=1, yaw=studio?-.08:.52, pitch=studio?.594:.54, targetYaw=yaw,targetPitch=pitch, px=5,py=5,pulse=10;
  let pulseStart=-10000;
  let pointerId:number|null=null, downX=0,downY=0,startYaw=yaw,startPitch=pitch;
  const motion=matchMedia("(prefers-reduced-motion: reduce)");let reduced=motion.matches;
  const resize=()=>{const r=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,r.width<700?1.25:studio?1.75:1.7,4096/Math.max(1,r.width));canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));aspect=r.width/Math.max(1,r.height);width=r.width;gl.viewport(0,0,canvas.width,canvas.height);};
  const draw=(time:number)=>{
    if(lost||!visible||document.hidden)return;
    if(!reduced&&time-lastDraw<33){raf=requestAnimationFrame(draw);return;}
    lastDraw=time;
    const idle=reduced?0:Math.sin(time*.00016)*.034;
    yaw+=(targetYaw+idle-yaw)*.12;pitch+=(targetPitch-pitch)*.12;
    const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.sin(pitch),q=Math.cos(pitch);
    // Fit the complete survey box at every orbit angle, including its lower strata.
    let maxX=0,minY=Infinity,maxY=-Infinity;
    for(const x of [-X,X])for(const z of [-Z,Z])for(const y of [BASE,3.8]){
      maxX=Math.max(maxX,Math.abs(x*c-z*s));
      const sy=-x*s*p+(y-.72)*q-z*c*p;
      minY=Math.min(minY,sy);maxY=Math.max(maxY,sy);
    }
    const scaleX=studio?Math.max(5.15,4.43*aspect):Math.max(maxX*1.045,(maxY-minY)*.535*aspect);
    gl.uniform1f(u.uOffset,studio?.61:(minY+maxY)/2);
    gl.uniform1f(u.uDensity,studio?Math.min(1,.5+width/1500):Math.min(1,.40+width/1200));
    gl.uniform3f(u.uRight,c,0,-s);gl.uniform3f(u.uUp,-s*p,q,-c*p);gl.uniform3f(u.uForward,-s*q,-p,-c*q);
    gl.uniform2f(u.uScale,scaleX,scaleX/aspect);gl.uniform2f(u.uPointer,px,py);
    gl.uniform1f(u.uDpr,dpr);gl.uniform1f(u.uTime,time*.001);gl.uniform1f(u.uMotion,reduced?0:1);pulse=Math.max(0,Math.min(10,(time-pulseStart)*.00115));
    gl.uniform1f(u.uPulse,pulse);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,2);drawBuffer(buffers[0],gl.TRIANGLES,0,0);gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.enable(gl.BLEND);gl.depthMask(false);drawBuffer(buffers[1],gl.LINES,0,0);drawBuffer(buffers[2],gl.POINTS,1,0);drawBuffer(buffers[3],gl.POINTS,1,1);
    gl.depthMask(true);
    if(!reduced)raf=requestAnimationFrame(draw);
  };
  const render=()=>{cancelAnimationFrame(raf);if(visible&&!lost)raf=requestAnimationFrame(draw);};
  const locate=(e:PointerEvent)=>{const r=canvas.getBoundingClientRect();px=(e.clientX-r.left)/r.width*2-1;py=1-(e.clientY-r.top)/r.height*2;};
  const move=(e:PointerEvent)=>{
    locate(e);if(pointerId===e.pointerId){const dx=e.clientX-downX,dy=e.clientY-downY;targetYaw=Math.max(studio?-.66:-.72,Math.min(studio?.66:1.3,startYaw-dx*(studio?.0025:.004)));targetPitch=Math.max(studio?.35:.28,Math.min(studio?.85:.95,startPitch+dy*.003));}
    else if(!studio&&!reduced&&e.pointerType==="mouse"){targetYaw=.52+px*.09;targetPitch=.54-py*.055;}
    if(reduced){yaw=targetYaw;pitch=targetPitch;render();}
  };
  const down=(e:PointerEvent)=>{if(pointerId!==null||e.button!==0)return;locate(e);pointerId=e.pointerId;downX=e.clientX;downY=e.clientY;startYaw=targetYaw;startPitch=targetPitch;host.setPointerCapture(e.pointerId);};
  const up=(e:PointerEvent)=>{if(pointerId!==e.pointerId)return;pointerId=null;if(e.type==="pointerup"&&Math.hypot(e.clientX-downX,e.clientY-downY)<7){locate(e);pulseStart=performance.now();}if(host.hasPointerCapture(e.pointerId))host.releasePointerCapture(e.pointerId);if(reduced)render();};
  const leave=()=>{if(pointerId===null){px=5;py=5;}};
  const key=(e:KeyboardEvent)=>{switch(e.key){case"ArrowLeft":targetYaw-=.12;break;case"ArrowRight":targetYaw+=.12;break;case"ArrowUp":targetPitch+=.08;break;case"ArrowDown":targetPitch-=.08;break;case"Enter":case" ":px=0;py=0;pulseStart=performance.now();break;default:return;}e.preventDefault();targetYaw=Math.max(studio?-.66:-.72,Math.min(studio?.66:1.3,targetYaw));targetPitch=Math.max(studio?.35:.28,Math.min(studio?.85:.95,targetPitch));if(reduced){yaw=targetYaw;pitch=targetPitch;render();}};
  const ro=new ResizeObserver(()=>{resize();render();});ro.observe(canvas);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;cancelAnimationFrame(raf);if(visible)render();});io.observe(host);
  const onMotion=()=>{reduced=motion.matches;render();};motion.addEventListener("change",onMotion);
  const onLost=(e:Event)=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);canvas.dataset.unavailable="true";};
  canvas.addEventListener("webglcontextlost",onLost);
  host.addEventListener("pointermove",move);host.addEventListener("pointerdown",down);host.addEventListener("pointerup",up);host.addEventListener("pointercancel",up);host.addEventListener("pointerleave",leave);host.addEventListener("keydown",key);
  resize();render();
  return ()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();motion.removeEventListener("change",onMotion);canvas.removeEventListener("webglcontextlost",onLost);host.removeEventListener("pointermove",move);host.removeEventListener("pointerdown",down);host.removeEventListener("pointerup",up);host.removeEventListener("pointercancel",up);host.removeEventListener("pointerleave",leave);host.removeEventListener("keydown",key);for(const {b} of buffers)gl.deleteBuffer(b);gl.deleteProgram(program);};
}
