import type { Drill, Track } from "./path";
import { lessonName } from "./course-view";

const mdn = "https://developer.mozilla.org/en-US/docs/Web/";
const htmlPages = [
  "Heading_Elements",
  "p",
  "title",
  "section",
  "p",
  "Heading_Elements",
  "p",
  "p",
  "strong",
  "blockquote",
  "p",
  "p",
  "style",
  "a",
  "img",
  "table",
  "ul",
  "span",
  "div",
  "p",
  "a",
  "iframe",
  "script",
  "a",
  "head",
  "header",
  "meta",
  "code",
  "main",
  "html",
  "p",
  "footer",
  "span",
  "form",
  "form",
  "textarea",
  "input/date",
  "input",
  "input",
  "canvas",
  "svg",
  "picture",
  "video",
  "audio",
  "object",
  "iframe",
  "output",
  "button",
  "p",
  "script",
  "script",
  "script",
  "button",
  "meta",
  "a",
  "br",
  "html",
  "main",
  "details",
  "article",
];
const htmlGuides: Record<number, string> = {
  4: "HTML/Reference/Global_attributes/title",
  7: "HTML/Reference/Global_attributes/style",
  10: "HTML/Guides/Comments",
  11: "CSS/Reference/Properties/color",
  19: "HTML/Reference/Global_attributes/class",
  20: "HTML/Reference/Global_attributes/id",
  26: "HTML/Reference/Elements/meta/name/viewport",
  29: "HTML/Reference/Global_attributes/lang",
  37: "HTML/Reference/Attributes/required",
  38: "HTML/Reference/Attributes/form",
  40: "SVG/Reference/Element/circle",
  47: "API/Geolocation_API",
  48: "HTML/Reference/Global_attributes/draggable",
  49: "API/Web_Storage_API",
  50: "API/Web_Workers_API",
  51: "API/Server-sent_events",
  52: "Accessibility/ARIA/Reference/Attributes/aria-label",
};
const jsPages = [
  "Statements/let",
  "Statements/const",
  "API/console/log_static",
  ..."Addition Subtraction Multiplication Division Remainder Exponentiation Increment Decrement Addition_assignment Strict_equality Strict_inequality Greater_than Logical_AND Logical_OR Logical_NOT Conditional_operator"
    .split(" ")
    .map((op) => "Operators/" + op),
  "Statements/if...else",
  ..."String Boolean /null undefined /typeof Number String Boolean String/length String/toUpperCase String/trim String/slice parseInt Math/round Math/sqrt"
    .split(" ")
    .map((name) =>
      name.startsWith("/") ? "Operators" + name : "Global_Objects/" + name,
    ),
  "Statements/return",
  "Functions",
  "Functions/Arrow_functions",
  "Functions/Arrow_functions",
  "Functions/Default_parameters",
  "Functions/rest_parameters",
  "Operators/Destructuring",
  "Operators/Destructuring",
  "Functions",
  "Functions",
  "Guide/Closures",
  "Statements/return",
  "Operators/Object_initializer",
  "Operators/Property_accessors",
  "Operators/Property_accessors",
  "Operators/Assignment",
  "Operators/delete",
  "Global_Objects/Object/keys",
  "Global_Objects/Object/values",
  "Global_Objects/Object/entries",
  "Operators/Spread_syntax",
  "Operators/Destructuring",
  "Operators/Optional_chaining",
  "Operators/Nullish_coalescing",
  "Global_Objects/JSON/stringify",
  "Global_Objects/JSON/parse",
  "Global_Objects/Array",
  "Global_Objects/Array/length",
  "Global_Objects/Array",
  ..."push pop shift unshift map filter reduce find includes join slice"
    .split(" ")
    .map((name) => "Global_Objects/Array/" + name),
  ..."Document/body Document/querySelector Document/getElementById Document/querySelectorAll Document/title Node/textContent Document/createElement Element/append Element/prepend DOMTokenList/add DOMTokenList/remove DOMTokenList/toggle Element/setAttribute HTMLElement/style HTMLElement/dataset Element/click_event Event/target KeyboardEvent/key Event/preventDefault Event/stopPropagation Event/Event EventTarget/dispatchEvent EventTarget/removeEventListener EventTarget/addEventListener EventTarget/addEventListener Window/setTimeout Window/clearTimeout"
    .split(" ")
    .map((name) => "API/" + name),
  "Global_Objects/Promise/resolve",
  "Global_Objects/Promise/then",
  "Global_Objects/Promise/catch",
  "Global_Objects/Promise/finally",
  "Statements/async_function",
  "Operators/await",
  "Global_Objects/Promise/all",
  "Global_Objects/Promise/race",
  "Statements/for",
  "Statements/for...of",
  "Statements/while",
  "Statements/try...catch",
  "Classes",
  "Classes/extends",
  "Global_Objects/Set",
  "Global_Objects/Map",
  "Global_Objects/RegExp",
  "Global_Objects/Date",
];
export function references(track: Track, i: number, drill: Drill) {
  const property = drill.example.match(/\{ ([\w-]+):/)?.[1];
  const target = jsPages[i];
  const detail =
    track.key === "css"
      ? "CSS/Reference/Properties/" + property
      : track.key === "html"
        ? (htmlGuides[i] ?? "HTML/Reference/Elements/" + htmlPages[i])
        : target.startsWith("API/")
          ? target
          : "JavaScript/" +
            (target.startsWith("Guide/") ? "" : "Reference/") +
            target;
  const reading =
    track.key === "html"
      ? ["HTML living standard", "https://html.spec.whatwg.org/multipage/"]
      : track.key === "javascript"
        ? ["JavaScript guide", mdn + "JavaScript/Guide"]
        : property === "font-family"
          ? [
              "CSS Fonts · W3C",
              "https://www.w3.org/TR/css-fonts-4/#font-family-prop",
            ]
          : ["Learn CSS · web.dev", "https://web.dev/learn/css/"];
  return [
    {
      name: "MDN · " + (track.key === "css" ? property : lessonName(drill)),
      url: mdn + detail,
    },
    { name: reading[0], url: reading[1] },
  ];
}
