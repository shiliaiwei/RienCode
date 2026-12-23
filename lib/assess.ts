import { parseHTML } from "linkedom";
import { parse } from "acorn";
import postcss from "postcss";
import { checkCode } from "./code-diagnostics";
import { foundations } from "./foundations";
import { lessonIndex } from "./path";
import { markupPlans, mission, first } from "./missions";
export const known = lessonIndex();
function statements(source: string) {
  return parse(source, { ecmaVersion: "latest" })
    .body.filter((n) => n.type !== "EmptyStatement")
    .map((n) =>
      JSON.stringify(n, (k, v) =>
        ["start", "end", "raw"].includes(k) ? undefined : v,
      ),
    );
}
export function grade(id: string, code: string) {
  const lesson = known.get(id);
  if (!lesson || !code.trim() || code.length > 15000) return 0;
  const { track, drill, index: i } = lesson;
  const plan = mission(track.key, i, drill);
  try {
    if (track.key === "javascript") {
      const expected = statements(plan.example),
        actual = statements(code);
      if (!expected.every((s, j) => actual[j] === s)) return 0;
      return actual.length === expected.length + 1 &&
        actual.at(-1) === statements(plan.extension!)[0]
        ? 2
        : 1;
    }
    if (track.key === "css") {
      const tree = postcss.parse(code);
      const [selector, prop] = plan.example.split(/ \{ |: /);
      const normalize = (s: string) =>
        s
          .toLowerCase()
          .replace(/\s*([,/])\s*/g, "$1")
          .replace(/\s+/g, " ")
          .trim();
      function has(sel: string) {
        let value = "";
        for (const rule of tree.nodes)
          if (rule.type === "rule" && rule.selectors.includes(sel))
            for (const decl of rule.nodes)
              if (decl.type === "decl" && decl.prop === prop)
                value = decl.value;
        return normalize(value) === normalize(drill.term);
      }
      return !has(selector)
        ? 0
        : has(selector === ".tile" ? ".trail" : ".tile")
          ? 2
          : 1;
    }
    // HTML's browser error recovery must not make invalid tag syntax pass a
    // mission. Keep the editor's checks non-blocking, but verify awards on the server.
    if (checkCode("html", code).some(issue => issue.severity === "error")) return 0;
    const { document: doc } = parseHTML(
      "<html><head></head><body></body></html>",
    );
    if (i === 2 && !/^\s*<!doctype\s+html>/i.test(code)) return 0;
    doc.body.innerHTML = code.replace(/<!doctype\s+html>/gi, "");
    doc
      .querySelectorAll("template,noscript,[hidden]")
      .forEach((e) => e.remove());
    const custom = foundations.find((f) => "html-valley-" + f[0] === id);
    if (custom || ![22, 49, 50, 51].includes(i))
      doc.querySelectorAll("script").forEach((e) => e.remove());
    if (i !== 12) doc.querySelectorAll("style").forEach((e) => e.remove());
    function matches(s: string) {
      if (s === "comment")
        return Array.from(doc.body.childNodes).some(
          (n) => n.nodeType === 8 && n.textContent?.trim(),
        );
      if (s.startsWith("&"))
        return (
          code.includes(s) &&
          Array.from(doc.querySelectorAll("p")).some((p) =>
            p.textContent?.includes(
              s === "&amp;"
                ? "&"
                : s === "&copy;"
                  ? "©"
                  : String.fromCodePoint(128512),
            ),
          )
        );
      return Array.from(doc.body.querySelectorAll(s.replace(/^\*/, ""))).some(
        (el) => {
          if (
            Array.from(el.attributes).some(
              (a) =>
                a.name !== "required" &&
                !a.value.trim() &&
                a.name !== "controls",
            )
          )
            return false;
          if (s === "script")
            return (
              statements(el.textContent || "")[0] ===
              statements(drill.example.slice(8, -9))[0]
            );
          if (s === "style")
            return /p\s*\{\s*color\s*:\s*teal\s*;?\s*\}/i.test(
              el.textContent || "",
            );
          return s.startsWith("*") || !!el.textContent?.trim();
        },
      );
    }
    if (!matches(first[i]?.[1] ?? markupPlans[i][1])) return 0;
    return (
      custom
        ? custom[8](doc as unknown as Document)
        : matches(markupPlans[i][2])
    )
      ? 2
      : 1;
  } catch {
    return 0;
  }
}
export function correct(id: string, code: string) {
  return grade(id, code) === 2;
}
