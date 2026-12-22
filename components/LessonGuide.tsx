import { ArrowUpRight, Code, Books } from "@phosphor-icons/react/dist/ssr";
import type { Track, Drill } from "@/lib/path";
import { references } from "@/lib/references";
import { filenames } from "@/lib/workspace";
import { mission } from "@/lib/missions";

export type LessonProps = { track: Track; drill: Drill; index: number };
export function description({ track, drill, index }: LessonProps) {
  if (track.key === "css" && drill.example.includes("font-family:"))
    return "The browser tries fonts from left to right. End the list with serif so the text still has a serif typeface when a named font is missing.";
  return mission(track.key, index, drill).definition;
}
export function ReferenceLinks({ track, drill, index }: LessonProps) {
  return (
    <section className="rc-references">
      <h2>
        <Books size={21} /> Further reading
      </h2>
      {references(track, index, drill).map((ref) => (
        <a
          key={ref.url}
          target="_blank"
          rel="noopener noreferrer"
          href={ref.url}
        >
          {ref.name}
          <ArrowUpRight size={17} />
        </a>
      ))}
    </section>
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
        <code>{sample}</code>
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
                '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>RienCode</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Trail map</h1>\n  <script src="main.js"></script>\n</body>\n</html>'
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
