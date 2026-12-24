import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
} from "@phosphor-icons/react/dist/ssr";
import { trail } from "@/lib/course-trail";
import { LazyCourseFinder, LazyCourseSignal } from "./CoursesLazy";

type Stop = (typeof trail)[number];
const label = (course: Stop) =>
  course.count + (course.intro ? " intro lessons" : " lessons");

function Beacon({ course }: { course: Stop }) {
  return (
    <span className="trail-beacon" aria-hidden>
      <svg viewBox="0 0 220 64" fill="none" stroke="currentColor">
        <ellipse cx="110" cy="33" rx="105" ry="27" opacity=".27" />
        <ellipse
          cx="110"
          cy="33"
          rx="97"
          ry="24"
          opacity=".65"
          strokeDasharray="1 5"
          strokeWidth="2"
        />
        <ellipse cx="110" cy="33" rx="86" ry="21" opacity=".8" />
        <ellipse cx="110" cy="33" rx="80" ry="18" opacity=".4" />
        <ellipse
          cx="110"
          cy="33"
          rx="68"
          ry="15"
          fill="currentColor"
          fillOpacity=".1"
          opacity=".5"
        />
        <ellipse
          cx="110"
          cy="33"
          rx="53"
          ry="11"
          strokeDasharray="3 3"
          opacity=".6"
        />
        <ellipse
          cx="110"
          cy="33"
          rx="39"
          ry="8"
          fill="currentColor"
          fillOpacity=".2"
        />
        <path
          d="M5 33h20m170 0h20M110 53v10M110 4v9"
          stroke="#fff"
          opacity=".76"
        />
        <path
          d="M24 33c0 11.6 38.5 21 86 21s86-9.4 86-21"
          strokeWidth="2"
          strokeDasharray="34 92 11 44"
        />
        <g fill="#fff" stroke="none">
          <circle cx="24" cy="33" r="2" />
          <circle cx="196" cy="33" r="2" />
          <circle cx="110" cy="54" r="2" />
        </g>
      </svg>
      <Image
        alt=""
        src={"/course-map/" + course.symbol + ".webp"}
        width={448}
        height={448}
        sizes="(max-width: 700px) 34vw, 190px"
        draggable={false}
        loading="lazy"
      />
    </span>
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
                <Link
                  className="trail-step"
                  href={course.href}
                  prefetch={false}
                >
                  <span className="trail-barcode" aria-hidden /><span className="trail-tab">{label(course)}</span><Beacon course={course} />
                  <span className="trail-index">
                    {n === course.count ? (
                      <Check size={15} aria-label="Completed" />
                    ) : (
                      String(i + 1).padStart(2, "0")
                    )}
                  </span>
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
                    Learn now <ArrowUpRight aria-hidden weight="bold" size={18} />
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
