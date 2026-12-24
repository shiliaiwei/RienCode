"use client";

import { useRef, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  MagnifyingGlass,
  List,
  BookOpen,
  X,
} from "@phosphor-icons/react";
import Link from "./LearningLink";
import { trail, findCourses } from "@/lib/course-trail";
import CourseSignal from "./lidar/CourseSignal";

type Stop = (typeof trail)[number];
const label = (course: Stop) =>
  course.count + (course.intro ? " intro lessons" : " lessons");

function CourseFinder() {
  const [query, search] = useState("");
  const [opened, open] = useState(false);
  const [cursor, select] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const results = findCourses(query);
  function change(value: string) {
    search(value);
    select(0);
    open(true);
    if (list.current) list.current.scrollTop = 0;
  }
  function close() {
    open(false);
    select(0);
    search("");
  }
  return (
    <div
      className="trail-finder"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && opened) {
          e.preventDefault();
          close();
          input.current?.focus();
        }
      }}
    >
      <div className="trail-input">
        <MagnifyingGlass size={20} aria-hidden />
        <input
          role="combobox"
          ref={input}
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Find a course"
          aria-controls="course-options"
          aria-expanded={opened}
          aria-autocomplete="list"
          aria-activedescendant={
            opened && results.length ? "course-option-" + cursor : undefined
          }
          enterKeyHint="go"
          placeholder="Search"
          value={query}
          onClick={() => open(true)}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Enter") {
              e.preventDefault();
              if (!opened) {
                open(true);
                return;
              }
              list.current
                ?.querySelector<HTMLAnchorElement>("#course-option-" + cursor)
                ?.click();
            }
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              open(true);
              if (!results.length) return;
              const next =
                ((opened ? cursor : e.key === "ArrowDown" ? -1 : 0) +
                  (e.key === "ArrowDown" ? 1 : -1) +
                  results.length) %
                results.length;
              select(next);
              requestAnimationFrame(() =>
                list.current?.children[next]?.scrollIntoView({
                  block: "nearest",
                }),
              );
            }
          }}
        />
        {opened && (
          <button
            aria-label="Close course search"
            onClick={() => {
              close();
              input.current?.focus();
            }}
          >
            <X size={17} />
          </button>
        )}
      </div>
      <button
        className="trail-all"
        aria-controls="course-options"
        aria-expanded={opened && !query}
        onClick={(e) => {
          if (opened && !query) close();
          else {
            change("");
            if (e.detail && matchMedia("(pointer: coarse)").matches) {
              e.currentTarget.focus({ preventScroll: true });
            } else input.current?.focus({ preventScroll: true });
          }
        }}
      >
        <List size={20} aria-hidden />
        All courses
      </button>
      <div className="trail-options" hidden={!opened}>
        <div
          ref={list}
          role="listbox"
          id="course-options"
          aria-label="All courses"
        >
          {opened &&
            results.map((c, i) => (
              <Link
                id={"course-option-" + i}
                role="option"
                tabIndex={-1}
                aria-selected={i === cursor}
                key={c.key}
                href={c.href}
                prefetch={false}
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => select(i)}
                onClick={close}
              >
                <img
                  src={"/course-map/" + c.symbol + ".webp"}
                  width={38}
                  height={38}
                  alt=""
                />
                <strong>{c.name}</strong>
                <small>{label(c)}</small>
                <ArrowUpRight aria-hidden size={16} />
              </Link>
            ))}
        </div>
        {!results.length && (
          <p role="status">
            No matching courses.{" "}
            <button
              onClick={() => {
                change("");
                input.current?.focus();
              }}
            >
              Show all
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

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
      <img
        alt=""
        src={"/course-map/" + course.symbol + ".webp"}
        width={448}
        height={448}
        draggable={false}
        loading="lazy"
        decoding="async"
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
        <CourseFinder />
      </div>
      <div className="trail-landscape">
        <CourseSignal count={trail.length} />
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
                  <Beacon course={course} />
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
                    <ArrowUpRight aria-hidden weight="bold" />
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
