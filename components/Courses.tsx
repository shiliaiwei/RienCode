import { CourseLink } from "./HomeMotion";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
} from "@phosphor-icons/react/dist/ssr";
import { trail } from "@/lib/course-trail";
import { LazyCourseFinder, LazyCourseSignal } from "./CoursesLazy";

type Stop = (typeof trail)[number];
const label = (course: Stop) =>
  course.count + (course.intro ? " intro lessons" : " lessons");

export default function Courses({ completed = [] }: { completed?: number[] }) {
  return (
    <section
      id="courses"
      className="course-trail"
      aria-labelledby="courses-heading"
    >
      <div className="trail-title rc-width">
        <h2 id="courses-heading">
          Courses<span>.</span>
        </h2>
        <LazyCourseFinder />
      </div>
      <div className="trail-landscape">
        <LazyCourseSignal count={trail.length} />
        <ol className="trail-stops rc-width">
          {trail.map((course, i) => {
            const n = completed[i] ?? 0;
            return (
              <li
                key={course.key}
                style={{ "--tone": course.color } as CSSProperties}
              >
                <CourseLink href={course.href}>
                  <span className="trail-tier" data-tier={course.tier}>
                    {course.tier}
                  </span>
                  <span className="trail-grid" aria-hidden />
                  <Image
                    className="trail-logo"
                    alt=""
                    width={80}
                    height={80}
                    src={`/logos/${course.symbol}-original.svg`}
                    draggable={false}
                  />
                  <span className="trail-copy">
                    <span className="trail-name">{course.name}</span>
                    <span className="trail-count">
                      <BookOpen aria-hidden size={17} />
                      {n ? n + "/" + course.count + " complete" : label(course)}
                    </span>
                  </span>
                  {n > 0 && (
                    <span className="trail-progress" aria-hidden>
                      <span style={{ width: (100 * n) / course.count + "%" }} />
                    </span>
                  )}
                  <span className="trail-go">
                    {n ? "Continue" : "Learn"}{" "}
                    <ArrowUpRight aria-hidden weight="bold" size={18} />
                  </span>
                </CourseLink>
              </li>
            );
          })}
        </ol>
      </div>
      <Link href="/courses" className="trail-catalog">
        Course catalog <ArrowRight aria-hidden size={19} />
      </Link>
    </section>
  );
}
