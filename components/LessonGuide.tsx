import { Code } from "@phosphor-icons/react/dist/ssr";
import type { Track, Drill } from "@/lib/path";
import { walkthrough } from "@/lib/walkthrough";
import { references } from "@/lib/references";
import { filenames } from "@/lib/workspace";
import { mission } from "@/lib/missions";

export type LessonProps = { track: Track; drill: Drill; index: number };
const phrases = [
  "A heading",
  "An editor",
  "The doctype",
  "A section",
  "The title attribute",
  "A paragraph",
  "The style attribute",
  "A blockquote",
  "Named CSS colors",
  "A style element",
  "An anchor",
  "Alternative text",
  "An unordered list",
  "A span",
  "A div",
  "A class",
  "An id",
  "An iframe",
  "A script",
  "A relative URL",
  "The head",
  "A header",
  "Viewport metadata",
  "The code tag",
  "The lang attribute",
  "An entity",
  "A named reference",
  "A numeric reference",
  "A label",
  "The method attribute",
  "A textarea",
  "An input type",
  "The form attribute",
  "A canvas",
  "Lazy loading",
  "A button",
  "Local storage",
  "A worker",
  "An accessible name",
  "Percent encoding",
  "A br",
  "The document language",
  "An article",
  "An asterisk",
  "A slash",
  "Two asterisks",
  "Greater than",
  "An exclamation mark",
  "A ternary",
  "An if statement",
  "A Boolean",
  "String length",
  "An arrow",
  "Empty parentheses",
  "Array patterns",
  "Object patterns",
  "A callback",
  "A closure",
  "An early return",
  "An object",
  "A dot",
  "Optional chaining",
  "Nullish coalescing",
  "Array length",
  "Index zero",
  "A click listener",
  "The event target",
  "The key property",
  "Removing a listener",
  "An async function",
  "A for loop",
  "for of",
  "A Set",
  "A Map",
  "A regular expression",
  "A new Date",
];
// Link the concept where it is explained. The full guide is part of the
// example text, so reading never requires a separate list of references.
export function Theory(props: LessonProps) {
  const { track, index, drill } = props;
  const [detail, guide] = references(track, index, drill);
  const { definition } = mission(track.key, index, drill);
  const concept =
    phrases.find((term) => definition.startsWith(term + " ")) ??
    definition.split(" ")[0];
  const prefix = definition.startsWith("Use h2")
    ? "Use "
    : definition.startsWith("Combine ")
      ? "Combine "
      : "";
  const anchor =
    prefix === "Use " ? "h2" : prefix ? "structure, text and links" : concept;
  return (
    <div className="theory-copy">
      <p>
        {prefix}
        <a href={detail.url} target="_blank" rel="noopener noreferrer">
          {anchor}
        </a>
        {definition.slice(prefix.length + anchor.length)}
      </p>
      <Example {...props} />
      <h2>How it works</h2>
      <p>
        {walkthrough(track, index)}{" "}
        <span>
          See{" "}
          <a href={guide.url} target="_blank" rel="noopener noreferrer">
            {guide.name}
          </a>
          .
        </span>
      </p>
    </div>
  );
}
export function Example({ track, drill, index }: LessonProps) {
  const { example } = mission(track.key, index, drill);
  const css = track.key === "css";
  const sample = css
    ? example.replace("{ ", "{\n  ").replace("; }", ";\n}")
    : example;
  const serif = css && example.includes("font-family:");
  return (
    <section className="rc-example">
      <div className="rc-file">
        <Code size={19} />
        {filenames[track.key]}
        <span>Example</span>
      </div>
      <pre>
        <code>
          {sample.split("\n").map((line, n) => (
            <span className="theory-line" key={n}>
              {line}
            </span>
          ))}
        </code>
      </pre>
      {serif && (
        <div className="rc-specimen">
          <div>
            Sans-serif<span>Along the river</span>
          </div>
          <div>
            Serif<span>Along the river</span>
          </div>
        </div>
      )}
      {track.key === "html" && (
        <details>
          <summary>HTML document structure</summary>
          <pre>
            <code>
              {
                '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>RienCode</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>My page</h1>\n  <script src="main.js"></script>\n</body>\n</html>'
              }
            </code>
          </pre>
        </details>
      )}
    </section>
  );
}
export function MissionList({
  tasks,
  steps,
}: {
  tasks: string[];
  steps: number;
}) {
  return (
    <section className="rc-goals">
      <h2>Hands-on missions</h2>
      <ol>
        {tasks.map((task, n) => (
          <li key={n} data-done={n < steps}>
            <b>{n + 1}</b>
            <div>
              {task}
              <small>{n < steps ? "Completed · 5 XP" : "+5 XP"}</small>
            </div>
          </li>
        ))}
      </ol>
      <div className="rc-bonus">
        Lesson bonus <strong>+5 XP</strong>
      </div>
    </section>
  );
}
