import { CourseLink } from "./HomeMotion";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  SealCheck,
} from "@phosphor-icons/react/dist/ssr";
import { trail } from "@/lib/course-trail";
import { LazyCourseFinder, LazyCourseSignal } from "./CoursesLazy";

type Stop = (typeof trail)[number];
const label = (course: Stop) =>
  course.count + (course.intro ? " intro lessons" : " lessons");

// Sample layered contour lines on a fixed character grid.
function AsciiTerrain({ phase }: { phase: number }) {
  const scale = "  .:-=+*#";
  const rows = Array.from({ length: 22 }, (_, y) =>
    Array.from({ length: 72 }, (_, x) => {
      const ridge =
        12 + 4 * Math.sin(x / 10 + phase) + 2 * Math.cos(x / 5 - phase);
      const depth = y - ridge;
      const intensity =
        Math.exp(-Math.abs(depth) / 5) *
        (0.65 + 0.35 * Math.cos(depth * 2.6 + x / 12));
      return scale[Math.round(intensity * (scale.length - 1))];
    }).join(""),
  );
  return (
    <svg className="trail-ascii" viewBox="0 0 360 176" aria-hidden>
      {rows.map((row, i) => (
        <text
          key={i}
          x="0"
          y={8 * (i + 1)}
          textLength="360"
          lengthAdjust="spacingAndGlyphs"
        >
          {row}
        </text>
      ))}
    </svg>
  );
}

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
                  <span className="trail-art">
                    <AsciiTerrain phase={i * 1.4} />
                    <Image
                      className="trail-logo"
                      alt=""
                      width={80}
                      height={80}
                      src={`/logos/${course.symbol}-original.svg`}
                      draggable={false}
                    />
                  </span>
                  <span className="trail-name">{course.name}</span>
                  <span className="trail-summary">{course.summary}</span>
                  <span className="trail-count">
                    <BookOpen aria-hidden size={17} />
                    {n ? n + "/" + course.count + " complete" : label(course)}
                  </span>
                  <span className="trail-price">
                    Price
                    <strong>
                      <SealCheck weight="fill" size={22} aria-hidden />
                      {course.tier}
                    </strong>
                  </span>
                  {n > 0 && (
                    <span className="trail-progress" aria-hidden>
                      <span style={{ width: (100 * n) / course.count + "%" }} />
                    </span>
                  )}
                  <span className="trail-go">
                    {n === course.count
                      ? "Review course"
                      : n
                        ? "Continue"
                        : "Start course"}{" "}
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
