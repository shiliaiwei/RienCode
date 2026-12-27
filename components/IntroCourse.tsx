import Link from "./LearningLink";
import { introductions } from "@/lib/intro-courses";

export default function IntroCourse({
  course,
  step,
}: {
  course: (typeof introductions)[number];
  step: number;
}) {
  const { lessons, key, name, symbol } = course;
  const item = lessons[step];
  const next = introductions[introductions.findIndex((t) => t.key === key) + 1];
  const url = (index: number) => "/courses/" + key + "?lesson=" + (index + 1);
  return (
    <article className="intro-course" key={key + step}>
      <aside>
        <img
          alt=""
          width={96}
          height={96}
          src={"/logos/ascii/" + symbol + ".webp"}
        />
        <h1>{name}</h1>
        <ol>
          {lessons.map((lesson, i) => (
            <li key={i}>
              <Link
                href={url(i)}
                aria-current={i === step ? "step" : undefined}
              >
                <span>0{i + 1}</span> {lesson.title}
              </Link>
            </li>
          ))}
        </ol>
      </aside>
      <div>
        <small>
          Lesson {step + 1} of {lessons.length}
        </small>
        <h2>{item.title}</h2>
        <p>{item.text}</p>
        <pre>
          <code>{item.code}</code>
        </pre>
        <details>
          <summary>Reveal output</summary>
          <samp>{item.output}</samp>
          <p>{item.why}</p>
        </details>
        <footer>
          <Link data-cli="compact" href="/#courses">Course map</Link>
          <Link
            data-cli="primary"
            className="rc-primary"
            href={
              step + 1 < lessons.length
                ? url(step + 1)
                : next
                  ? "/courses/" + next.key
                  : "/courses"
            }
          >
            {step + 1 < lessons.length
              ? "Next lesson"
              : next
                ? "Learn " + next.name
                : "All courses"}
          </Link>
        </footer>
      </div>
    </article>
  );
}
