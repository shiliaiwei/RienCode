import {parseHTML} from "linkedom";
import {foundations} from "./foundations";
import {lessonIndex} from "./path";
export const known=lessonIndex();
export function correct(id:string,code:string){
 const lesson=known.get(id);if(!lesson)return false;
 const custom=foundations.find(f=>"html-valley-"+f[0]===id);
 if(!custom)return code.trim()===lesson.drill.example.trim();
 try{
 const {document:doc}=parseHTML("<html><head></head><body></body></html>");
 doc.body.innerHTML=code;
 doc.querySelectorAll("template,script,style,noscript,[hidden]").forEach(e=>e.remove());
 return custom[8](doc as unknown as Document)
 }catch{return false}
}
