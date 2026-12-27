import Link from "next/link";
import type { Summary } from "@/lib/course-view";
import { courseOptions, trail } from "@/lib/course-trail";
import { catalog, lessonId, tracks } from "@/lib/path";
import CourseFinder from "./CourseFinder";
import { LazyCourseSignal } from "./CoursesLazy";
import "./course-shelf.css";

type CollectionProps = { marks: Summary[] | null };

// Both pages receive the same server-rendered shelf. Only the search box
// needs the searchable lesson titles in the browser.
export function CourseShelf({ marks }: CollectionProps) {
  const byLesson = new Map(marks?.map((mark) => [mark.lessonId, mark]));
  const progress = new Map<string, number | null>(tracks.map(({ key }) => {
    const lessons = catalog(key);
    const saved = lessons.map((_, i) => byLesson.get(lessonId(key, i)));
    const started = saved.some((mark) =>
      mark && (mark.startedAt || mark.completed || mark.steps || mark.attempts)
    );
    const completed = saved.filter((mark) => mark?.completed).length;
    return [key, started ? Math.round(completed * 100 / lessons.length) : null];
  }));

  return (
    <ol className="course-shelf" aria-label="Course collection">
      {trail.map((course) => {
        const percent = progress.get(course.key);
        return (
          <li key={course.key}>
            <Link className="trail-step" href={course.href} prefetch={false}>
              <span className="shelf-art">
                <img
                  src={`/logos/ascii/${course.symbol}.webp`}
                  width={256}
                  height={256}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </span>
              <span className="shelf-info">
                <strong>{course.name}</strong>
                <span className="shelf-summary">{course.detail}</span>
                <span className="shelf-count">
                  {course.count} lessons
                  {percent != null && <span> · {percent}% complete</span>}
                </span>
              </span>
              <span className="shelf-price">{course.tier}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export default function Courses({ marks }: CollectionProps) {
  return (
    <section id="courses" className="course-trail" aria-labelledby="courses-heading">
      <div className="trail-title rc-width">
        <h2 id="courses-heading">
          Courses<span>.</span>
        </h2>
        <CourseFinder courses={courseOptions} />
      </div>
      <div className="trail-landscape">
        <LazyCourseSignal count={trail.length} />
        <div className="rc-width">
          <CourseShelf marks={marks} />
        </div>
      </div>
      <Link href="/courses" className="trail-catalog" data-cli="action">
        Course catalog
      </Link>
    </section>
  );
}
