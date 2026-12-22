
export const curriculum = [
  { key:"html", name:"HTML", logo:"/logos/html5.svg", total:60, groups:[
    {name:"HTML Basic", lessons:["HTML Introduction","HTML Editors","HTML Basic","HTML Elements","HTML Attributes","HTML Headings","HTML Paragraphs","HTML Styles","HTML Formatting","HTML Quotations","HTML Comments","HTML Colors","HTML CSS","HTML Links","HTML Images"]},
    {name:"HTML Text", lessons:["HTML Tables","HTML Lists","HTML Block and Inline","HTML Div","HTML Classes","HTML Id","HTML Iframes","HTML JavaScript","HTML File Paths","HTML Head"]},
    {name:"Links & Images", lessons:["HTML Layout","HTML Responsive","HTML Computercode","HTML Semantics","HTML Style Guide","HTML Entities","HTML Symbols","HTML Emojis"]},
    {name:"Tables & Lists", lessons:["HTML Forms","HTML Form Attributes","HTML Form Elements","HTML Input Types","HTML Input Attributes","HTML Input Form Attributes","HTML Canvas","HTML SVG"]},
    {name:"Forms", lessons:["HTML Media","HTML Video","HTML Audio","HTML Plug-ins","HTML YouTube","HTML Web APIs"]},
    {name:"Media", lessons:["HTML Geolocation","HTML Drag and Drop","HTML Web Storage","HTML Web Workers","HTML SSE","HTML Accessibility"]},
    {name:"Advanced", lessons:["HTML Charset","HTML URL Encode","HTML vs XHTML","HTML Best Practices","HTML Project","HTML Quiz","HTML Certificate"]},
  ]},
  { key:"css", name:"CSS", logo:"/logos/css3.svg", total:80, groups:[
    {name:"CSS Basic",count:14},{name:"CSS Text",count:12},{name:"CSS Box",count:12},{name:"CSS Layout",count:12},
    {name:"CSS Flex",count:8},{name:"CSS Grid",count:8},{name:"CSS Responsive",count:7},{name:"CSS Animation",count:7},
  ]},
  { key:"javascript", name:"JavaScript", logo:"/logos/javascript.svg", total:120, groups:[
    {name:"JS Basic",count:20},{name:"JS Data",count:15},{name:"JS Function",count:12},{name:"JS Object",count:14},
    {name:"JS Array",count:14},{name:"JS DOM",count:15},{name:"JS Event",count:10},{name:"JS Async",count:10},{name:"JS Advanced",count:10},
  ]},
] as const;
