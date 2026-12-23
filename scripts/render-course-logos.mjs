// Generate the homepage logo surveys from RienCode's local technology marks.
// Optional generator dependency: npm install --no-save --package-lock=false @napi-rs/canvas
// Then run: node scripts/render-course-logos.mjs
import { createRequire } from "node:module";
const { createCanvas, loadImage } = createRequire(import.meta.url)("@napi-rs/canvas");
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const specs = [
  ["html5", [255, 119, 58]],
  ["css3", [60, 185, 255]],
  ["javascript", [255, 226, 42]],
];
for (const [name, rgb] of specs) {
  const mask = createCanvas(192, 192), m = mask.getContext("2d");
  const svg = await loadImage(join(root, "public", "logos", name + ".svg"));
  // Existing shields use transparent cutouts for their white digits.
  if (name !== "javascript") {
    m.fillStyle = "#fff";
    m.beginPath();
    [[1.5,0],[22.5,0],[20.59,21.56],[11.98,24],[3.41,21.56]]
      .forEach(([x,y],i) => i ? m.lineTo(x*8,y*8) : m.moveTo(x*8,y*8));
    m.closePath(); m.fill();
  }
  m.drawImage(svg, 0, 0, 192, 192);
  const pixels = m.getImageData(0,0,192,192).data;
  const sample = (x,y) => {
    if (x<0||x>=192||y<0||y>=192) return 0;
    const i = (Math.floor(y)*192+Math.floor(x))*4;
    if (pixels[i+3] < 128) return 0;
    if (name === "javascript" && pixels[i]+pixels[i+1]+pixels[i+2] < 70) return 3;
    return pixels[i]>220 && pixels[i+1]>220 && pixels[i+2]>220 ? 2 : 1;
  };
  const canvas = createCanvas(960, 526), g=canvas.getContext("2d");
  let seed=5382;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rgbString=(a,alpha)=>`rgba(${a.join(",")},${alpha})`;
  g.fillStyle="#000";g.fillRect(0,0,960,526);
  const project=(x,y,z=0)=>{
    const xx=x*.966+z*.259, zz=-x*.259+z*.966;
    const yy=y*.993-zz*.12, depth=y*.12+zz*.993;
    const scale=710/(710-depth);
    return [480+xx*scale,232+yy*scale];
  };
  const line=(a,b,c,w=1)=>{
    g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=c;g.lineWidth=w;g.stroke();
  };
  const dot=(p,c,s)=>{g.fillStyle=c;g.fillRect(p[0]-s/2,p[1]-s/2,s,s);};
  // Survey contours and sparse ground points are common across the course art.
  const terrain=(x,z)=> 135 + 13*Math.sin(x*.019+z*.021) + 8*Math.cos(z*.028-x*.012);
  const ground=(x,z)=>project(x,terrain(x,z),z);
  for(let j=0;j<39;j++){
    const z=-355+j*17;
    for(let i=0;i<110;i++){
      const x=-440+i*8;
      line(ground(x,z),ground(x+8,z),rgbString([43,205,208],j%6===0?.33:.10),.8);
    }
  }
  for(let i=0;i<8500;i++){
    const x=(rnd()-.5)*890,z=(rnd()-.5)*650;
    dot(ground(x,z),rgbString(i%41===0?[194,255,96]:[50,187,194],.12+rnd()*.48),.6+rnd()*1.2);
  }
  // Low-intensity occluding surface keeps the contour field out of the logo.
  const at=(x,y,z=0)=>project((x-96)*1.78,(y-96)*1.78-8,z);
  const shape=name==="javascript"?[[0,0],[192,0],[192,192],[0,192]]:[[12,0],[180,0],[164.72,172.48],[95.82,192],[27.28,172.48]];
  for(let depth=-25;depth<=0;depth+=5){
    g.beginPath();shape.forEach(([x,y],i)=>{const p=at(x,y,depth);i?g.lineTo(...p):g.moveTo(...p);});g.closePath();
    if(depth===0){g.fillStyle="#030708";g.fill();}
    g.strokeStyle=rgbString(rgb,depth===0?1:.43);g.lineWidth=depth===0?2.5:1.25;g.stroke();
  }
  for(const [x,y] of shape)line(at(x,y,-25),at(x,y,0),rgbString(rgb,.66),1.25);

  // Sample the exact logo faces and digit cutouts into a dense scan lattice.
  const step=3.0, white=[231,251,255];
  const tone=k=>k===2?white:rgb;
  for(let y=1;y<192;y+=step)for(let x=1;x<192;x+=step){
    const k=sample(x,y);if(k!==1&&k!==2)continue;
    const p=at(x,y), c=tone(k);
    const edge=sample(x+step,y)!==k||sample(x-step,y)!==k||sample(x,y+step)!==k||sample(x,y-step)!==k;
    if(sample(x+step,y)===k)line(p,at(x+step,y),rgbString(c,.28),.85);
    if(sample(x,y+step)===k)line(p,at(x,y+step),rgbString(c,.31),.85);
    dot(p,rgbString(c,edge?1:.84+rnd()*.16),edge?3.65:2.55+rnd()*.7);
  }
  // Fine edge samples define the outer shield and the authentic cutouts.
  for(let y=1;y<191;y+=1.35)for(let x=1;x<191;x+=1.35){
    const k=sample(x,y);if(k!==1&&k!==2)continue;
    if(sample(x+1.5,y)!==k||sample(x,y+1.5)!==k)dot(at(x,y),rgbString(tone(k),.94),2.0);
  }
  // Small depth cues around the mark, with clear black space between elements.
  for(let i=0;i<1600;i++){
    const a=rnd()*Math.PI*2,r=165+rnd()*80;
    const p=project(Math.cos(a)*r,Math.sin(a)*r-12,-10-rnd()*90);
    if(rnd()<.32)dot(p,rgbString(i%9===0?white:rgb,.06+rnd()*.28),.7+rnd()*1.3);
  }
  await writeFile(join(root,"public",`lidar-course-${name}.webp`),canvas.toBuffer("image/webp",85));
}
