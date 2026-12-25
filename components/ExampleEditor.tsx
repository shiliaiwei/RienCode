"use client";
import { useRef, useEffect } from "react";
import { EditorView, minimalSetup } from "codemirror";
import { syntaxHighlighting } from "@codemirror/language";
import { classHighlighter } from "@lezer/highlight";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import type { Language } from "@/lib/workspace";

export default function ExampleEditor({
  language,
  initial,
  onChange,
}: {
  language: Language;
  initial: string;
  onChange: (value: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const editor = new EditorView({
      parent: host.current!,
      doc: initial,
      extensions: [
        minimalSetup,
        { html, css, javascript }[language](),
        syntaxHighlighting(classHighlighter),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ "aria-label": "Edit example" }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onChange(update.state.doc.toString());
        }),
      ],
    });
    editor.focus();
    return () => editor.destroy();
  }, [language, initial, onChange]);
  return <div className="live-code demo-editor" ref={host} />;
}
