// Local language diagnostics: not a grader, and never execute learner code.
import { htmlLanguage } from "@codemirror/lang-html";
import { cssLanguage } from "@codemirror/lang-css";
import { parse } from "acorn";
import type { Language } from "./workspace";

export const htmlTags = (
  "a abbr address area article aside audio b base bdi bdo blockquote body br button canvas caption cite code col colgroup data datalist dd del details dfn dialog div dl dt em embed fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 head header hgroup hr html i iframe img input ins kbd label legend li link main map mark math menu meta meter nav noscript object ol optgroup option output p picture pre progress q rp rt ruby s samp script search section select selectedcontent slot small source span strong style sub summary sup svg table tbody td template textarea tfoot th thead time title tr track u ul var video wbr"
).split(" ");
export const voidTags = new Set("area base br col embed hr img input link meta source track wbr".split(" "));
const optionalEnd = new Set("html head body li dt dd p rt rp optgroup option colgroup thead tbody tfoot tr td th".split(" "));
const legacyTags = new Set("acronym applet basefont bgsound big blink center command content dir font frame frameset image isindex keygen listing marquee menuitem multicol nextid nobr noembed noframes param plaintext rb rtc spacer strike tt xmp".split(" "));
const known = new Set([...htmlTags, ...legacyTags]);
export type CodeIssue = {
  from: number;
  to: number;
  severity: "error" | "warning";
  message: string;
  replacement?: string;
  related?: { from: number; to: number; expected: string; replacement: string };
};
type Supports = (property: string, value: string) => boolean;

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    const next = [i + 1];
    for (let j = 0; j < b.length; j++)
      next.push(Math.min(next[j] + 1, row[j + 1] + 1, row[j] + Number(a[i] !== b[j])));
    row = next;
  }
  return row[b.length];
}
function nearbyTag(name: string) {
  if (name.length > 32) return undefined;
  const ranked = htmlTags.map(tag => ({ tag, n: distance(name, tag) })).sort((a, b) => a.n - b.n);
  return ranked[0].n <= (name.length >= 5 ? 2 : 1) && ranked[0].n < ranked[1].n
    ? ranked[0].tag : undefined;
}

export function checkCode(language: Language, source: string, supports?: Supports): CodeIssue[] {
  const issues: CodeIssue[] = [];
  if (source.length > 15000 || !source.trim()) return issues;
  const add = (issue: CodeIssue) => {
    if (issues.length >= 30) return;
    // A parser may report a missing token at EOF. Mark the previous character.
    const from = Math.min(Math.max(issue.from, 0), Math.max(0, source.length - 1));
    const to = Math.max(from + 1, Math.min(issue.to, source.length));
    if (!issues.some(i => i.from === from && i.to === to && i.message === issue.message))
      issues.push({ ...issue, from, to });
  };
  if (language === "javascript") {
    try {
      // Parse only. Imports and modern JavaScript syntax are valid even if the
      // isolated training preview cannot use external resources.
      parse(source, { ecmaVersion: "latest", sourceType: "module", allowHashBang: true });
    } catch (error) {
      // Classic scripts and modules have slightly different valid grammar.
      // Avoid flagging a browser script simply because it is not a module.
      try { parse(source, { ecmaVersion: "latest", sourceType: "script", allowHashBang: true }); return []; } catch {}
      const err = error as { pos?: number; message?: string };
      if (typeof err.pos === "number")
        add({ from: err.pos, to: err.pos + 1, severity: "error",
          message: "JavaScript: " + (err.message ?? "Invalid syntax").replace(/ \(\d+:\d+\)$/, "") + "." });
    }
    return issues;
  }
  const tree = (language === "html" ? htmlLanguage : cssLanguage).parser.parse(source);
  tree.iterate({
    enter(ref) {
      if (issues.length >= 30) return false;
      const node = ref.node;
      if (ref.type.isError) {
        let label: string = language === "html" ? "HTML" : "CSS";
        for (let parent = node.parent; parent; parent = parent.parent) {
          if (parent.name === "Script") { label = "JavaScript"; break; }
          if (parent.name === "StyleSheet") { label = "CSS"; break; }
        }
        add({ from: ref.from, to: ref.to, severity: "error", message:
          label === "HTML" ? "HTML: check the tag, closing bracket or attribute quotes." :
          label === "CSS" ? "CSS: check the property, colon, semicolon and braces." :
          "JavaScript: check the expression, brackets and punctuation." });
        return false;
      }
      if (language === "html" && ref.name === "MismatchedCloseTag") {
        const tag = node.getChild("TagName");
        if (tag) add({ from: tag.from, to: tag.to, severity: "error",
          message: "Closing tag </" + source.slice(tag.from, tag.to) + "> has no matching opening tag." });
      }
      if (language === "html" && ref.name === "Attribute") {
        const name = node.getChild("AttributeName");
        const value = node.getChild("AttributeValue");
        if (name && value && source.slice(name.from, name.to).toLowerCase() === "style") {
          const raw = source.slice(value.from, value.to);
          const quoted = /^["']/.test(raw);
          if (quoted && raw.at(-1) !== raw[0]) return;
          const css = quoted ? raw.slice(1, -1) : raw;
          // Entity decoding changes offsets; do not produce misleading markers.
          if (css && !css.includes("&")) {
            const start = value.from + Number(quoted);
            for (const issue of checkCode("css", "a{" + css + "}", supports)) {
              const from = Math.min(css.length - 1, Math.max(0, issue.from - 2));
              const to = Math.min(css.length, Math.max(from + 1, issue.to - 2));
              add({ from: start + from, to: start + to, severity: issue.severity, message: issue.message });
            }
          }
        }
      }
      if (language === "html" && ref.name === "Element") {
        const open = node.getChild("OpenTag") ?? node.getChild("SelfClosingTag");
        const tag = open?.getChild("TagName");
        if (!tag) return;
        const name = source.slice(tag.from, tag.to).toLowerCase();
        // Embedded SVG and MathML have their own element vocabularies.
        let foreign = false;
        for (let parent = node.parent; parent; parent = parent.parent) {
          if (parent.name !== "Element") continue;
          const ancestor = parent.getChild("OpenTag")?.getChild("TagName");
          if (ancestor && /^(svg|math)$/i.test(source.slice(ancestor.from, ancestor.to))) { foreign = true; break; }
        }
        if (foreign) return;
        const close = node.getChild("CloseTag")?.getChild("TagName");
        if (!known.has(name) && !name.includes("-")) {
          const suggestion = nearbyTag(name);
          const matched = close && source.slice(close.from, close.to).toLowerCase() === name && suggestion;
          const related = matched && close && suggestion ? { from: close.from, to: close.to, expected: source.slice(close.from, close.to), replacement: suggestion } : undefined;
          add({ from: tag.from, to: tag.to, severity: "error",
            message: "Unknown HTML tag <" + name + ">." + (suggestion ? " Did you mean <" + suggestion + ">?" : " Use a valid HTML element."),
            replacement: suggestion, related });
          if (matched && close && suggestion)
            add({ from: close.from, to: close.to, severity: "error", message: "Use the matching closing tag </" + suggestion + ">.", replacement: suggestion,
              related: { from: tag.from, to: tag.to, expected: source.slice(tag.from, tag.to), replacement: suggestion } });
        } else if (close && source.slice(close.from, close.to).toLowerCase() !== name) {
          add({ from: close.from, to: close.to, severity: "error", message: "Closing tag must match <" + name + ">. Use </" + name + ">.", replacement: name });
        } else if (open?.name === "OpenTag" && open.getChild("EndTag") && !close &&
          !optionalEnd.has(name) && !voidTags.has(name) && known.has(name) && !node.type.isError) {
          add({ from: tag.from, to: tag.to, severity: "warning", message: "Missing closing tag </" + name + ">." });
        }
      }
      if (ref.name === "Declaration" && supports) {
        // Only validate normal rule declarations. At-rule descriptors
        // (font-face, property, etc.) have different valid vocabularies.
        if (node.parent?.parent?.name !== "RuleSet") return;
        const property = node.getChild("PropertyName");
        const colon = node.getChild(":");
        if (!property || !colon) return;
        const name = source.slice(property.from, property.to);
        const value = source.slice(colon.to, node.to).replace(/!\s*important\s*$/i, "").trim();
        if (!value || name.startsWith("--") || name.startsWith("-")) return;
        if (!supports(name, "initial")) {
          add({ from: property.from, to: property.to, severity: "warning", message: "CSS property “" + name + "” is not recognized by this browser." });
        } else if (!supports(name, value)) {
          add({ from: colon.to, to: node.to, severity: "warning", message: "CSS: “" + value.slice(0, 80) + "” is not a supported value for " + name + "." });
        }
      }
    },
  });
  return issues.sort((a, b) => a.from - b.from);
}
