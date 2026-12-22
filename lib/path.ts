import {curriculum} from "./curriculum";
export const tracks = [
 {key:"html",name:"HTML",symbol:"html5",color:"#ff7443",summary:"Structure a page with headings, links, images and forms."},
 {key:"css",name:"CSS",symbol:"css3",color:"#42baff",summary:"Style a page with color, responsive layouts and motion."},
 {key:"javascript",name:"JavaScript",symbol:"javascript",color:"#f8df48",summary:"Make pages interactive with functions, events and data."}
] as const;
export type Track=typeof tracks[number];
export function trackFor(key:string){return tracks.find(t=>t.key===key)}
export const address=(course:string,n:number)=>"/learn/"+course+"/"+(n+1);
const earlier:Record<number,string>={0:"page",5:"sections",8:"emphasis",13:"links",16:"lists",15:"table",28:"semantic",33:"form",57:"project"};
export const lessonId=(key:string,n:number)=>key==="html"&&earlier[n]?"html-valley-"+earlier[n]:key+"-path-"+(n+1);
export type Drill={title:string;example:string;term:string;group:string};
const markup=[
'<h1>Hello</h1><p>My page</p>','<p>Saved in index.html</p>','<!DOCTYPE html><title>My page</title>','<section>News</section>','<p title="Hint">Point here</p>','<h2>Routes</h2>','<p>A new paragraph.</p>','<p style="color:teal">Lake</p>','<strong>Important</strong>','<blockquote>Keep learning.</blockquote>','<!-- A note -->','<p style="color:tomato">Sunset</p>','<style>p { color: teal; }</style><p>Sky</p>','<a href="#trail">Trail</a>','<img alt="A valley" src="valley.jpg">',
'<table><tr><td>River</td></tr></table>','<ul><li>Map</li></ul>','<span>Inline</span>','<div>Container</div>','<p class="peak">Peak</p>','<p id="trail">Trail</p>','<iframe title="Map" srcdoc="Map"></iframe>','<script>document.title="Trip"</script>','<a href="./notes.html">Notes</a>','<head><title>Guide</title></head>',
'<header>Guide</header>','<meta name="viewport" content="width=device-width, initial-scale=1">','<code>let x = 1</code>','<main>Guide</main>','<p lang="en">Hello</p>','<p>&amp;</p>','<p>&copy;</p>','<p>&#128512;</p>',
'<form><input type="email"></form>','<form method="post"></form>','<textarea>Notes</textarea>','<input type="date">','<input required>','<input form="trip" name="city">','<canvas width="240"></canvas>','<svg><circle r="20" cx="25" cy="25"/></svg>',
'<picture><img alt="Forest" src="trees.jpg"></picture>','<video controls></video>','<audio controls></audio>','<object type="application/pdf">Document</object>','<iframe title="YouTube video" loading="lazy"></iframe>','<output>Result</output>',
'<button type="button">Find location</button>','<p draggable="true">Move me</p>','<script>const store = localStorage;</script>','<script>const workerType = typeof Worker;</script>','<script>const streamType = typeof EventSource;</script>','<button aria-label="Close">X</button>',
'<meta charset="UTF-8">','<a href="my%20trip">Trip</a>','<br />','<html lang="en"><title>Trip</title></html>','<main><h1>Trail</h1></main>','<details><summary>Answer</summary>HTML</details>','<article><h1>Course record</h1></article>'
];
const properties=[
'color:teal','background-color:navy','opacity:0.6','background-image:linear-gradient(teal, navy)','background-size:cover','background-position:center','background-repeat:no-repeat','background-attachment:fixed','visibility:visible','cursor:pointer','accent-color:orange','color-scheme:dark','outline:2px solid teal','outline-offset:4px',
'font-family:serif','font-size:24px','font-weight:bold','font-style:italic','line-height:1.6','text-align:center','text-transform:uppercase','text-decoration:underline','letter-spacing:3px','word-spacing:6px','text-shadow:1px 2px gray','white-space:nowrap',
'width:80%','height:90px','max-width:200px','min-height:120px','padding:20px','margin:12px','border:2px solid teal','border-radius:15px','box-sizing:border-box','box-shadow:0 3px 8px gray','overflow:auto','aspect-ratio:2 / 1',
'display:inline-block','position:relative','top:8px','left:10px','z-index:2','float:left','clear:both','object-fit:contain','vertical-align:middle','isolation:isolate','column-count:2','column-gap:16px',
'display:flex','flex-direction:column','flex-wrap:wrap','justify-content:space-between','align-items:center','align-content:stretch','flex-grow:1','flex-basis:120px',
'display:grid','grid-template-columns:1fr 2fr','grid-template-rows:60px auto','gap:12px','grid-auto-flow:column','grid-column:1 / 3','place-items:center','grid-auto-rows:80px',
'width:90vw','min-height:50vh','font-size:clamp(16px, 4vw, 32px)','max-inline-size:100%','overflow-wrap:anywhere','container-type:inline-size','padding-inline:5%',
'transform:rotate(8deg)','transform-origin:left','transition:color 300ms','animation-name:fade','animation-duration:2s','animation-timing-function:ease-in','animation-iteration-count:infinite'
];
const scripts=[
'let score = 1;','const name = "Rien";','console.log("Hello");','let total = 4 + 2;','let change = 9 - 3;','let area = 4 * 5;','let half = 8 / 2;','let odd = 7 % 2;','let square = 3 ** 2;','let n = 0; n++;','let n = 2; n--;','let n = 2; n += 4;','let same = 5 === 5;','let different = 3 !== 2;','let big = 9 > 5;','let both = true && false;','let either = false || true;','let off = !true;','let label = true ? "yes" : "no";','if (true) console.log("Go");',
'let city = "Kampot";','let active = true;','let empty = null;','let missing = undefined;','let kind = typeof 7;','let count = Number("12");','let word = String(12);','let flag = Boolean(1);','let size = "River".length;','let caps = "river".toUpperCase();','let clean = " hi ".trim();','let part = "valley".slice(0, 3);','let value = parseInt("42px", 10);','let nearest = Math.round(2.8);','let root = Math.sqrt(16);',
'function greet() { return "Hi"; }','function add(a, b) { return a + b; }','const double = x => x * 2;','const hello = () => "Hello";','function greet(name = "Sam") { return name; }','const sum = (...nums) => nums.length;','const first = ([a]) => a;','const id = ({id}) => id;','const call = fn => fn();','const twice = fn => x => fn(fn(x));','const make = x => () => x;','function positive(n) { if (n > 0) return true; return false; }',
'const user = { name: "Rien" };','const p = {x:2}; console.log(p.x);','const p = {x:2}; console.log(p["x"]);','const p = {}; p.x = 3;','const p = {x:1}; delete p.x;','const keys = Object.keys({a:1});','const vals = Object.values({a:1});','const pairs = Object.entries({a:1});','const copy = {...{x:1}};','const {x} = {x:1};','const name = ({})?.name;','const n = null ?? 0;','const json = JSON.stringify({x:1});','const data = JSON.parse("{}");',
'const a = [1, 2];','const n = [1, 2].length;','const first = [3, 5][0];','const a = []; a.push(4);','const last = [3, 4].pop();','const first = [3, 4].shift();','const a = []; a.unshift(1);','const a = [1, 2].map(x => x * 2);','const a = [1, 2].filter(x => x > 1);','const n = [1, 2].reduce((a,b) => a+b, 0);','const x = [1, 2].find(n => n > 1);','const has = [1, 2].includes(2);','const s = [1, 2].join("-");','const a = [1, 2].slice(1);',
'const page = document.body;','const el = document.querySelector("p");','const el = document.getElementById("map");','const all = document.querySelectorAll("p");','document.title = "Trip";','document.body.textContent = "Hi";','const el = document.createElement("p");','document.body.append("Hi");','document.body.prepend("Hi");','document.body.classList.add("trip");','document.body.classList.remove("trip");','document.body.classList.toggle("dark");','document.body.setAttribute("lang", "en");','document.body.style.color = "teal";','document.body.dataset.city = "Kep";',
'document.addEventListener("click", () => {});','document.addEventListener("input", e => console.log(e.target));','document.addEventListener("keydown", e => console.log(e.key));','document.addEventListener("submit", e => e.preventDefault());','document.addEventListener("click", e => e.stopPropagation());','const event = new Event("start");','document.dispatchEvent(new Event("go"));','const fn = () => {}; document.removeEventListener("click", fn);','document.addEventListener("focus", () => {}, true);','document.addEventListener("click", () => {}, {once:true});',
'setTimeout(() => console.log("Hi"), 100);','const timer = setTimeout(() => {}, 50); clearTimeout(timer);','const p = Promise.resolve(1);','Promise.resolve(2).then(console.log);','Promise.reject("Oops").catch(console.log);','Promise.resolve().finally(() => {});','async function load() { return 1; }','async function load() { return await Promise.resolve(2); }','const p = Promise.all([1, 2]);','const p = Promise.race([1, 2]);',
'for (let i=0; i<3; i++) console.log(i);','for (const n of [1,2]) console.log(n);','let x=0; while (x<2) x++;','try { JSON.parse("{}"); } catch (e) {}','class Trail {}','class Peak extends Object {}','const ids = new Set([1, 2]);','const map = new Map();','const match = /a/.test("map");','const now = new Date();'
];
const topics="Variables|Constants|Console output|Addition|Subtraction|Multiplication|Division|Remainders|Powers|Increment|Decrement|Compound assignment|Strict equality|Inequality|Comparison|Logical AND|Logical OR|Negation|Conditional expressions|If statements|Strings|Booleans|Null|Undefined|Type checks|Number conversion|String conversion|Boolean conversion|String length|Uppercase|Trim spaces|Slice text|Parse integers|Rounding|Square roots|Return values|Parameters|Arrow functions|Zero arguments|Default parameters|Rest parameters|Array parameters|Object parameters|Callbacks|Function composition|Closures|Early returns|Object literals|Dot access|Bracket access|Add a property|Delete a property|Object keys|Object values|Object entries|Copy an object|Destructure an object|Optional chaining|Nullish coalescing|Serialize JSON|Parse JSON|Array literals|Array length|Array indexing|Push|Pop|Shift|Unshift|Map values|Filter items|Reduce totals|Find an item|Includes|Join values|Slice arrays|Document body|Query selector|Find by ID|Select all|Page title|Text content|Create elements|Append|Prepend|Add a class|Remove a class|Toggle a class|Set attributes|Inline styles|Data attributes|Click events|Input targets|Keyboard events|Prevent default|Stop propagation|Create an event|Dispatch events|Remove listeners|Capture phase|One-time listeners|Timeouts|Cancel a timer|Resolve a promise|Promise chains|Handle rejection|Finally|Async functions|Await|Promise all|Promise race|For loops|For of|While loops|Error handling|Classes|Inheritance|Sets|Maps|Regular expressions|Dates".split("|");
export function catalog(key:string):Drill[]{
 const track=curriculum.find(c=>c.key===key);if(!track)return [];
 let i=0;
 return track.groups.flatMap((g,j)=>Array.from({length:"lessons" in g?g.lessons.length:g.count},()=>{
 const n=i++;
 if("lessons" in g)return {group:["Foundations","Content and structure","Layout and semantics","Forms and graphics","Media","Browser features","Finishing a page"][j],title:g.lessons[n-[0,15,25,33,41,47,53][j]].replace(/^HTML /,""),example:markup[n],term:"",};
 if(key==="css"){
 const [prop,value]=properties[n].split(":");
 const selector=[58,59,65].includes(n)?".tile":".trail";
 return {group:g.name,title:prop.replaceAll("-"," " )+" · "+value,example:selector+" { "+prop+": "+value+"; }",term:value}
 }
 return {group:g.name,title:topics[n],example:scripts[n],term:""}
 }));
}
export const practiceAddress=(course:string,n:number)=>"/dashboard/practice/"+course+"/"+(n+1);
export function lessonIndex(){
 return new Map(tracks.flatMap(track=>catalog(track.key).map((drill,index)=>[lessonId(track.key,index),{track,drill,index}] as const)));
}
