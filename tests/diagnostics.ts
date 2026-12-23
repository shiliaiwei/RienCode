import assert from "node:assert/strict";
import { EditorState } from "@codemirror/state";
import { CompletionContext } from "@codemirror/autocomplete";
import { html } from "@codemirror/lang-html";
import { checkCode } from "../lib/code-diagnostics";
import { pairedHTMLCompletion } from "../lib/code-completion";

const typo = "<titlle>RienCode</titlle>";
const issues = checkCode("html", typo);
assert.equal(issues.length, 2);
assert.equal(issues[0].replacement, "title");
assert.equal(issues[0].related?.replacement, "title");
assert.equal(typo.slice(issues[0].from, issues[0].to), "titlle");
assert.match(issues[0].message, /Did you mean <title>/);
assert.match(checkCode("html", "<h1>Title</h2>")[0].message, /must match/);
assert.match(checkCode("html", "</h1>")[0].message, /no matching opening tag/);
assert.match(checkCode("html", "<div>Content")[0].message, /Missing closing tag/);
for (const markup of ["<p>One<p>Two", '<img src="a" alt="A">', "<input required>", "<my-widget>Hi</my-widget>", "<svg><circle r='4'/></svg>", "<!-- <titlle> -->", "<TITLE>Page</TITLE>"])
  assert.deepEqual(checkCode("html", markup), [], markup);
assert.ok(checkCode("html", '<h1 title="unterminated>').length > 0);
assert.ok(checkCode("html", "<script>const x = ;</script>").length > 0);
assert.ok(checkCode("css", ".tile { color red; }").length > 0);
const supports = (property: string, value: string) => property === "color" && ["initial", "teal", "var(--brand)"].includes(value);
assert.ok(checkCode("html", '<p style="color=teal">Hi</p>', supports).length > 0);
assert.match(checkCode("html", '<p style="color:reeed">Hi</p>', supports)[0].message, /value/);
assert.deepEqual(checkCode("html", '<p style="color:teal">Hi</p>', supports), []);
assert.match(checkCode("css", ".tile { colr: teal; }", supports)[0].message, /property/);
assert.match(checkCode("css", ".tile { color: reeed; }", supports)[0].message, /value/);
assert.deepEqual(checkCode("css", ".tile { color: teal; --brand: red; }", supports), []);
assert.deepEqual(checkCode("css", ".tile { color: var(--brand); }", supports), []);
assert.deepEqual(checkCode("css", "@font-face { font-family: demo; src: url(demo.woff2); }", supports), []);
assert.ok(checkCode("javascript", "const n = ;").length > 0);
assert.deepEqual(checkCode("javascript", "const n = 1; console.log(n);"), []);
assert.deepEqual(checkCode("javascript", "export const n = 1;"), []);
for (const [doc, expected] of [["<tit", "<title>"], ["<h1", "<h1>"], ["<im", "<img>"]]) {
  const state = EditorState.create({ doc, extensions: [html()] });
  const result = pairedHTMLCompletion(new CompletionContext(state, doc.length, false));
  assert.equal(result?.from, 0);
  assert.ok(result?.options.some(item => item.label === expected && item.apply));
}
const doc = "<!-- <tit";
const state = EditorState.create({ doc, extensions: [html()] });
assert.ok(!pairedHTMLCompletion(new CompletionContext(state, doc.length, false))?.options.some(x => x.label === "<title>"));
console.log("Language diagnostics and paired HTML completion tests passed.");
