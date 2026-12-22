import { mission } from "@/lib/missions";
import { auth } from "@/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import {
  catalog,
  trackFor,
  address,
  lessonId,
  practiceAddress,
} from "@/lib/path";
import ReadingMark from "@/components/ReadingMark";
import "../../../valley-home.css";

export default async function Lesson({
  params,
}: {
  params: Promise<{ course: string; step: string }>;
}) {
  const { course, step } = await params,
    t = trackFor(course),
    i = Number(step) - 1;
  const rows = catalog(course),
    row = rows[i];
  if (!t || !row || String(i + 1) !== step) notFound();
  const session = await auth(),
    id = lessonId(course, i);
  if (!session?.user?.id) redirect("/login?callbackUrl=" + encodeURIComponent(address(course, i)));
  const { definition: description, example, tasks } = mission(course, i, row);
  return (
    <main className="rc-home">
      <article className="reader syllabus hands-on-lesson">
        <ReadingMark id={id} owner={session?.user?.id} />
        <Link href={"/courses/" + course}>{t.name} lessons</Link>
        <p>
          {row.group} · Lesson {step} of {rows.length}
        </p>
        <h1>{row.title}</h1>
        <p>{description}</p>
        <section className="mission-card"><p className="hands-on">Mission 1 of 2 · Hands-on</p><h2>Full {t.name} syntax</h2><pre><code>{course === "html" ? "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\" />\n  <title>RienCode</title>\n  <link rel=\"stylesheet\" href=\"style.css\" />\n</head>\n<body>\n  <!-- Write your HTML here, inside body -->\n  <h1>Hello RienCode</h1>\n  <script src=\"script.js\"></script>\n</body>\n</html>" : example}</code></pre><p>Write inside <strong>&lt;body&gt;</strong>. Style with <Link href="/courses/css">CSS</Link>. Add action with <Link href="/courses/javascript">JavaScript</Link>.</p></section><h2>Example</h2>
        <pre>
          <code>{example}</code>
        </pre>
        <h2>Hands-on practice</h2>
        {tasks.map((task, n) => (
          <p key={n}>
            {n + 1}. {task}
          </p>
        ))}
        <Link
          className="practice-link"
          prefetch={false}
          href={practiceAddress(course, i)}
        >
          "Start Hands-on mission"
        </Link>
        <nav>
          {i > 0 && <Link href={address(course, i - 1)}>Previous lesson</Link>}
          {i + 1 < rows.length && (
            <Link href={address(course, i + 1)}>Next lesson</Link>
          )}
        </nav>
      </article>
    </main>
  );
}
