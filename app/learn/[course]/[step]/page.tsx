import { mission } from "@/lib/missions";
import { auth } from "@/auth";
import { notFound } from "next/navigation";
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
  const { definition: description, example, tasks } = mission(course, i, row);
  return (
    <main className="rc-home">
      <article className="reader syllabus">
        <ReadingMark id={id} owner={session?.user?.id} />
        <Link href={"/courses/" + course}>{t.name} lessons</Link>
        <p>
          {row.group} · Lesson {step} of {rows.length}
        </p>
        <h1>{row.title}</h1>
        <p>{description}</p>
        <h2>Example</h2>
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
          {session?.user?.id ? "Open practice" : "Sign in to practice"}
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
