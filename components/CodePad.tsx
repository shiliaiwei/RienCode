"use client";
import { useEffect, useRef, useState } from "react";
import { basicSetup, EditorView } from "codemirror";
import { EditorState, Compartment, Prec, StateEffect } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript, javascriptLanguage } from "@codemirror/lang-javascript";
import { oneDarkTheme } from "@codemirror/theme-one-dark";
import { acceptCompletion, autocompletion, completeFromList } from "@codemirror/autocomplete";
import { forceLinting, lintGutter, linter, type Diagnostic } from "@codemirror/lint";
import { CheckCircle, WarningCircle, CaretUp, CaretDown, Eye, EyeSlash, ArrowRight, X } from "@phosphor-icons/react";
import { checkCode, type CodeIssue } from "@/lib/code-diagnostics";
import { pairedHTMLCompletion } from "@/lib/code-completion";
import type { Language } from "@/lib/workspace";

import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

const palette = syntaxHighlighting(
  HighlightStyle.define([
    { tag: t.comment, color: "#8993ab", fontStyle: "italic" },
    { tag: [t.keyword, t.modifier], color: "#ff7da7" },
    { tag: [t.operator, t.angleBracket, t.punctuation], color: "#b8b7da" },
    { tag: [t.variableName, t.propertyName], color: "#8ecbff" },
    { tag: [t.attributeName, t.className, t.typeName], color: "#ffcf81" },
    { tag: t.tagName, color: "#ff7da7" },
    { tag: [t.string, t.attributeValue, t.regexp], color: "#9de3af" },
    { tag: [t.number, t.bool, t.null, t.unit], color: "#ffac80" },
    {
      tag: [t.function(t.variableName), t.function(t.propertyName)],
      color: "#cca4ff",
    },
    { tag: t.invalid, color: "#ff7182" },
  ]),
);

const refreshChecksEffect = StateEffect.define<null>();
function refreshChecks(editor: EditorView) {
  editor.dispatch({ effects: refreshChecksEffect.of(null) });
  forceLinting(editor);
}

type LocatedIssue = CodeIssue & { line: number; id: string; text: string };
function applyCorrection(editor: EditorView, issue: LocatedIssue, from = issue.from, to = issue.to) {
  if (!issue.replacement || editor.state.doc.sliceString(from, to) !== issue.text) return;
  const changes = [{ from, to, insert: issue.replacement }];
  const related = issue.related;
  if (related) {
    const delta = from - issue.from;
    const start = related.from + delta, end = related.to + delta;
    if (start < 0 || end > editor.state.doc.length ||
        editor.state.doc.sliceString(start, end) !== related.expected) {
      refreshChecks(editor); return;
    }
    changes.push({ from: start, to: end, insert: related.replacement });
  }
  editor.dispatch({ changes: changes.sort((a,b) => a.from-b.from) });
  editor.focus();
  refreshChecks(editor);
}

export default function CodePad({
  language, value, onEdit, locked, onPosition,
}: {
  language: Language;
  value: string;
  onEdit: (s: string) => void;
  locked: boolean;
  onPosition?: (position: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const states = useRef(new Map<Language, EditorState>());
  const config = useRef(new Compartment());
  const seed = useRef(value), initiallyLocked = useRef(locked);
  seed.current = value; initiallyLocked.current = locked;
  const latest = useRef(onEdit), position = useRef(onPosition);
  latest.current = onEdit;
  position.current = onPosition;
  const [issues, setIssues] = useState<LocatedIssue[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const ignored = useRef(new Map<Language, Set<string>>());
  const [ignoredCount, setIgnoredCount] = useState(0);

  useEffect(() => {
    setIssues([]);
    setExpanded(false);
    const skipped = ignored.current.get(language) ?? new Set<string>();
    ignored.current.set(language, skipped);
    const mode =
      language === "html"
        ? [
            html({ autoCloseTags: true }),
            autocompletion({
              override: [pairedHTMLCompletion],
              activateOnTyping: true,
              selectOnOpen: true,
            }),
          ]
        : language === "css"
          ? css()
          : [
              javascript(),
              javascriptLanguage.data.of({
                autocomplete: completeFromList(
                  ["console", "log", "document", "querySelector", "getElementById",
                    "addEventListener", "Math", "Promise", "setTimeout", "JSON",
                    "Array", "Number", "String"].map(label => ({ label })),
                ),
              }),
            ];
    const cachedStates = states.current;
    const editor = new EditorView({
      parent: host.current!,
      doc: seed.current,
      extensions: [
        basicSetup,
        oneDarkTheme,
        palette,
        mode,
        Prec.highest(keymap.of([{ key: "Enter", run: acceptCompletion }])),
        lintGutter({ hoverTime: 250 }),
        linter(v => {
          const source = v.state.doc.toString();
          const detected = checkCode(language, source,
            typeof CSS !== "undefined" ? (prop, val) => CSS.supports(prop, val) : undefined,
          ).map(issue => {
            const line = v.state.doc.lineAt(issue.from).number;
            const text = source.slice(issue.from, issue.to);
            return { ...issue, line, text, id: line + ":" + issue.message + ":" + text };
          });
          const visible = detected.filter(issue => !skipped.has(issue.id));
          setIssues(visible);
          setIgnoredCount(detected.length - visible.length);
          if (pausedRef.current) return [];
          return visible.map((issue): Diagnostic => ({
            from: issue.from, to: issue.to, severity: issue.severity,
            source: language === "javascript" ? "JavaScript" : language.toUpperCase(),
            message: issue.message,
            actions: [
              ...(issue.replacement ? [{
                name: "Replace with " + issue.replacement,
                apply: (editor: EditorView, from: number, to: number) => {
                  applyCorrection(editor, issue, from, to);
                },
              }] : []),
              { name: "Ignore", apply: editor => { skipped.add(issue.id); refreshChecks(editor); } },
            ],
          }));
        }, { delay: 440, needsRefresh: update => update.transactions.some(tr => tr.effects.some(effect => effect.is(refreshChecksEffect))) }),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          "aria-label": language === "javascript" ? "JavaScript code" : language.toUpperCase() + " code",
          autocapitalize: "off", spellcheck: "false",
        }),
        config.current.of(EditorState.readOnly.of(initiallyLocked.current)),
        EditorState.transactionFilter.of(tr => tr.newDoc.length > 15000 ? [] : tr),
        EditorView.updateListener.of(u => {
          if (u.docChanged || u.selectionSet) {
            const at = u.state.selection.main.head, line = u.state.doc.lineAt(at);
            position.current?.("Ln " + line.number + ", Col " + (at - line.from + 1));
          }
          if (u.docChanged) latest.current(u.state.doc.toString());
        }),
      ],
    });
    const previous = cachedStates.get(language);
    if (previous && previous.doc.toString() === seed.current) {
      editor.setState(previous);
      const at = previous.selection.main.head, line = previous.doc.lineAt(at);
      position.current?.("Ln " + line.number + ", Col " + (at - line.from + 1));
    }
    view.current = editor;
    refreshChecks(editor);
    return () => {
      cachedStates.set(language, editor.state);
      editor.destroy();
      view.current = null;
    };
  }, [language]);
  useEffect(() => {
    const v = view.current;
    if (v) v.dispatch({ effects: config.current.reconfigure(EditorState.readOnly.of(locked)) });
  }, [locked]);
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value)
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);

  function togglePause() {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    if (pausedRef.current) setExpanded(false);
    if (view.current) refreshChecks(view.current);
  }
  function focusIssue(issue: LocatedIssue) {
    const editor = view.current;
    if (!editor) return;
    const pos = Math.min(issue.from, editor.state.doc.length);
    editor.dispatch({ selection: { anchor: pos, head: Math.min(issue.to, editor.state.doc.length) },
      effects: EditorView.scrollIntoView(pos, { y: "center" }) });
    editor.focus();
  }
  function restore() {
    ignored.current.get(language)?.clear();
    if (view.current) refreshChecks(view.current);
  }
  function ignore(issue: LocatedIssue) {
    ignored.current.get(language)?.add(issue.id);
    if (view.current) refreshChecks(view.current);
  }
  function correct(issue: LocatedIssue) {
    const editor = view.current;
    if (editor) applyCorrection(editor, issue);
  }
  const errors = issues.filter(i => i.severity === "error").length;
  const warnings = issues.length - errors;
  const first = issues[0];
  return (
    <div className="practice-code">
      <div className="ws-code-host" ref={host} />
      {expanded && !paused && (
        <div className="ws-problems" aria-label="Code diagnostics">
          <div className="ws-problems-heading">
            <strong>Language checks</strong>
            <button type="button" aria-label="Close language checks" onClick={() => setExpanded(false)}><X size={16}/></button>
          </div>
          {issues.length ? issues.map(issue => (
            <div className={"ws-issue " + issue.severity} key={issue.id + issue.from}>
              <button className="ws-issue-location" type="button" onClick={() => focusIssue(issue)} title="Go to this line">
                <WarningCircle size={16}/> Ln {issue.line}
              </button>
              <span>{issue.message}</span>
              {issue.replacement && <button type="button" title={"Replace with " + issue.replacement} onClick={() => correct(issue)}>Fix <ArrowRight size={13}/></button>}
              <button type="button" title="Ignore this check" aria-label={"Ignore check at line " + issue.line} onClick={() => ignore(issue)}><EyeSlash size={16}/></button>
            </div>
          )) : <p>No language issues found.</p>}
          {ignoredCount > 0 && <button type="button" className="ws-restore" onClick={restore}>Restore {ignoredCount} ignored {ignoredCount === 1 ? "check" : "checks"}</button>}
        </div>
      )}
      <div className={"ws-diagnostics" + (!paused && errors ? " has-errors" : !paused && warnings ? " has-warnings" : "")}>
        <button type="button" className="ws-diagnostic-main" aria-expanded={expanded} disabled={paused} onClick={() => setExpanded(!expanded)}>
          {paused ? <EyeSlash size={17}/> : first ? <WarningCircle size={17}/> : <CheckCircle size={17}/>}
          <strong>{paused ? "Checks hidden" : issues.length ? [errors ? errors + (errors === 1 ? " error" : " errors") : "", warnings ? warnings + (warnings === 1 ? " warning" : " warnings") : ""].filter(Boolean).join(" · ") : "Syntax clear"}</strong>
          {!paused && (expanded ? <CaretDown size={14}/> : <CaretUp size={14}/>)}
        </button>
        {!paused && first && <button type="button" className="ws-first-issue" onClick={() => { setExpanded(true); focusIssue(first); }} title={first.message}>Line {first.line} · {first.message}</button>}
        {!paused && ignoredCount > 0 && !first && <button type="button" className="ws-restore" onClick={restore}>{ignoredCount} ignored · Restore</button>}
        <button type="button" className="ws-diagnostic-toggle" aria-label={paused ? "Show language checks" : "Hide language checks"} title={paused ? "Show checks" : "Hide checks; keep coding"} aria-pressed={paused} onClick={togglePause}>
          {paused ? <Eye size={18}/> : <EyeSlash size={18}/>}
        </button>
      </div>
    </div>
  );
}
