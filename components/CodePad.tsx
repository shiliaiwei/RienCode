"use client";
import { useEffect, useRef } from "react";
import { basicSetup, EditorView } from "codemirror";
import { EditorState, Compartment } from "@codemirror/state";
import { html, htmlLanguage } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript, javascriptLanguage } from "@codemirror/lang-javascript";
import { oneDarkTheme } from "@codemirror/theme-one-dark";
import { completeFromList, snippetCompletion } from "@codemirror/autocomplete";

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

export default function CodePad({
  language,
  value,
  onEdit,
  locked,
  onPosition,
}: {
  language: string;
  value: string;
  onEdit: (s: string) => void;
  locked: boolean;
  onPosition?: (position: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null),
    view = useRef<EditorView | null>(null);
  const states = useRef(new Map<string, EditorState>());
  const config = useRef(new Compartment()),
    latest = useRef(onEdit);
  latest.current = onEdit;
  useEffect(() => {
    const mode =
      language === "html"
        ? [
            html(),
            htmlLanguage.data.of({
              autocomplete: completeFromList(
                "h1 h2 h3 p div span em strong article main section ul li a form button"
                  .split(" ")
                  .map((tag) =>
                    snippetCompletion("<" + tag + ">${}</" + tag + ">", {
                      label: tag,
                      type: "type",
                    }),
                  ),
              ),
            }),
          ]
        : language === "css"
          ? css()
          : [
              javascript(),
              javascriptLanguage.data.of({
                autocomplete: completeFromList(
                  [
                    "console",
                    "log",
                    "document",
                    "querySelector",
                    "getElementById",
                    "addEventListener",
                    "Math",
                    "Promise",
                    "setTimeout",
                    "JSON",
                    "Array",
                    "Number",
                    "String",
                  ].map((label) => ({ label })),
                ),
              }),
            ];
    const editor = new EditorView({
      parent: host.current!,
      doc: value,
      extensions: [
        basicSetup,
        oneDarkTheme,
        palette,
        mode,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          "aria-label": "Practice code",
          autocapitalize: "off",
          spellcheck: "false",
        }),
        config.current.of(EditorState.readOnly.of(locked)),
        EditorState.transactionFilter.of((tr) =>
          tr.newDoc.length > 15000 ? [] : tr,
        ),
        EditorView.updateListener.of((u) => {
          if (u.docChanged || u.selectionSet) {
            const at = u.state.selection.main.head,
              line = u.state.doc.lineAt(at);
            onPosition?.("Ln " + line.number + ", Col " + (at - line.from + 1));
          }
          if (u.docChanged) latest.current(u.state.doc.toString());
        }),
      ],
    });
    const previous = states.current.get(language);
    if (previous && previous.doc.toString() === value) {
      editor.setState(previous);
      const at = previous.selection.main.head,
        line = previous.doc.lineAt(at);
      onPosition?.("Ln " + line.number + ", Col " + (at - line.from + 1));
    }
    view.current = editor;
    return () => {
      states.current.set(language, editor.state);
      editor.destroy();
      view.current = null;
    };
  }, [language]);
  useEffect(() => {
    const v = view.current;
    if (v)
      v.dispatch({
        effects: config.current.reconfigure(EditorState.readOnly.of(locked)),
      });
  }, [locked]);
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value)
      v.dispatch({
        changes: { from: 0, to: v.state.doc.length, insert: value },
      });
  }, [value]);
  return <div className="practice-code" ref={host} />;
}
