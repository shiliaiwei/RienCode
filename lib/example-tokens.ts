import { htmlLanguage } from "@codemirror/lang-html";
import { cssLanguage } from "@codemirror/lang-css";
import { javascriptLanguage } from "@codemirror/lang-javascript";
import { highlightCode, classHighlighter } from "@lezer/highlight";
import type { Track } from "@/lib/path";
const languages = {
  html: htmlLanguage,
  css: cssLanguage,
  javascript: javascriptLanguage,
};
export function tokenize(language: Track["key"], sample: string) {
  const lines: { value: string; classes: string; start: number }[][] = [[]];
  let start = 0;
  highlightCode(
    sample,
    languages[language].parser.parse(sample),
    classHighlighter,
    (value, classes) => {
      lines[lines.length - 1].push({ value, classes, start });
      start += value.length;
    },
    () => {
      lines.push([]);
      start++;
    },
  );
  return lines;
}
