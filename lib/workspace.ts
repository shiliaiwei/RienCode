import type { Track } from "./path";
export type Language = Track["key"];
export type Files = Record<Language, string>;
export const filenames: Files = {
  html: "index.html",
  css: "style.css",
  javascript: "main.js",
};

export function starterFiles(language: Language, starter: string): Files {
  const files: Files = { html: "", css: "", javascript: "" };
  if (language === "css") {
    files.html =
      '<div class="trail">\n  Trail map\n  <div class="tile">River</div>\n  <div class="tile">Forest</div>\n</div>';
  }
  if (language === "javascript") {
    files.html =
      '<p id="map">Trail map</p>\n<form>\n  <input placeholder="Trail name">\n  <button>Save</button>\n</form>';
  }
  files[language] = starter;
  return files;
}

const base =
  "body{padding:16px;font:16px/1.55 system-ui;color:#182236;overflow-wrap:anywhere}td,th{border:1px solid silver}pre{white-space:pre-wrap}input,button{font:inherit}";
const sampleCSS =
  "@keyframes fade{from{opacity:.3}to{opacity:1}}.trail{background:#cdf7eb;padding:14px;position:relative}.tile{background:#b1d7f8;padding:6px;margin:3px}";
const consoleOutput = `<script>
(function(){
 function line(...args){
   const pre=document.createElement('pre')
   pre.textContent=args.map(x=>{
    if(x instanceof Element)return x.outerHTML
    if(x&&typeof x==='object'){try{return JSON.stringify(x)}catch{}}
    return String(x)
   }).join(' ')
   document.body.append(pre)
 }
 console.log=console.warn=console.error=line
 window.addEventListener('error',e=>line(e.message))
 window.addEventListener('unhandledrejection',e=>line(e.reason))
})()
</script>`;

// srcDoc must be hosted by an iframe with an opaque origin, even for plain HTML.
export function makePreview(files: Files, language: Language, runJS: boolean) {
  const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${runJS ? "'unsafe-inline'" : "'none'"}; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'">`;
  const styles =
    base +
    (language === "css" ? sampleCSS : "") +
    files.css.replace(/<\/style/gi, "<\\/style");
  const script = runJS
    ? "<script>" +
      files.javascript.replace(/<\/script/gi, "<\\/script") +
      "</script>"
    : "";
  return (
    '<!DOCTYPE html><meta charset="utf-8">' +
    policy +
    "<style>" +
    styles +
    "</style><body>" +
    (runJS ? consoleOutput : "") +
    files.html +
    script
  );
}
