import { MatrixArt } from "./HomeMotion";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { trail } from "@/lib/course-trail";
import { LazyCourseFinder, LazyCourseSignal } from "./CoursesLazy";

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

export default function Courses({
  progress = [],
}: {
  progress?: (number | null)[];
}) {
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
            const percent = progress[i];
            return (
              <li
                key={course.key}
                style={{ "--tone": course.color } as CSSProperties}
              >
                <Link
                  className="trail-step"
                  href={course.href}
                  prefetch={false}
                >
                  <MatrixArt>
                    <AsciiTerrain phase={i * 1.4} />
                    <Image
                      className="trail-logo"
                      alt=""
                      width={80}
                      height={80}
                      src={`/logos/${course.symbol}-original.svg`}
                      draggable={false}
                    />
                  </MatrixArt>
                  <span className="trail-name">{course.name}</span>
                  <span className="trail-summary">{course.summary}</span>
                  <span className="trail-price">
                    Price <strong>{course.tier}</strong>
                  </span>
                  {percent != null && (
                    <span className="trail-status">
                      <span className="trail-progress" aria-hidden>
                        <span style={{ width: percent + "%" }} />
                      </span>
                      {percent}% complete
                    </span>
                  )}
                  <span className="trail-go">
                    {percent === 100
                      ? "Review course"
                      : percent != null
                        ? "Continue"
                        : "Start course"}
                  </span>
                </Link>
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
