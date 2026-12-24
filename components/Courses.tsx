"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  MagnifyingGlass,
  List,
  X,
} from "@phosphor-icons/react";
import Link from "./LearningLink";
import { trail, findCourses } from "@/lib/course-trail";
import { startCourseScan } from "./lidar/course-scan";
import CourseRiver from "./lidar/CourseRiver";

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
      <svg viewBox="0 0 168 68" fill="none" stroke="currentColor">
        <path
          d="M6 26 84 4l78 22v12L84 64 6 38Z"
          fill="#010b0c"
          strokeOpacity=".75"
        />
        <path d="M6 33 84 58l78-25M6 36 84 61l78-25" strokeOpacity=".52" />
        <path
          d="M8 33 84 58l76-25"
          strokeWidth="6"
          strokeDasharray="1 4"
          opacity=".67"
        />
        <path d="M6 26 84 4l78 22-78 26Z" fill="#041717" strokeWidth="1.6" />
        <path d="M14 26 84 7l70 19-70 22Z" strokeDasharray="3 3" />
        <path
          d="M25 26 84 10l59 16-59 18Z"
          fill="currentColor"
          fillOpacity=".12"
          strokeOpacity=".68"
        />
        <ellipse cx="84" cy="27" rx="40" ry="10" strokeOpacity=".74" />
        <ellipse
          cx="84"
          cy="27"
          rx="31"
          ry="7"
          fill="currentColor"
          fillOpacity=".34"
        />
        <path
          d="m6 35 18 6m120 0 18-6M66 54l18 6 18-6"
          stroke="#dafffa"
          strokeWidth="2"
        />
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

function useCourseScan() {
  const path = useRef<HTMLOListElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = path.current!,
      surface = canvas.current!;
    const nodes = Array.from(el.querySelectorAll("li"));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let scan: ReturnType<typeof startCourseScan>,
      tried = false,
      visible = false,
      frame = 0,
      last = -100;
    let pointer: PointerEvent | undefined;
    let current = -1;
    function resize() {
      scan?.resize();
      schedule();
    }
    function paint(now: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const y = Math.max(
        0,
        Math.min(1, (innerHeight * 0.49 - rect.top) / rect.height),
      );
      const active =
        el.querySelector("a:focus-visible")?.closest("li") ??
        (pointer?.target instanceof Element
          ? pointer.target.closest(".trail-step")?.closest("li")
          : null);
      const index = active
        ? nodes.indexOf(active)
        : Math.min(nodes.length - 1, Math.floor(y * nodes.length));
      if (current !== index) {
        nodes[current]?.removeAttribute("data-here");
        nodes[index].setAttribute("data-here", "");
        current = index;
        el.style.setProperty("--active", trail[index].color);
      }
      if (motion.matches) {
        delete surface.dataset.ready;
        el.style.removeProperty("--light-x");
        el.style.removeProperty("--light-y");
        return;
      }
      const x = pointer ? (pointer.clientX - rect.left) / rect.width : 0.5;
      const py = pointer
        ? (pointer.clientY - rect.top) / rect.height
        : (current + 0.5) / nodes.length;
      el.style.setProperty("--light-x", 100 * x + "%");
      el.style.setProperty("--light-y", 100 * py + "%");
      if (!tried) {
        tried = true;
        scan = startCourseScan(surface);
        scan?.resize();
      }
      if (scan && now - last < 40) {
        schedule();
        return;
      }
      last = now;
      scan?.draw(2 * x - 1, 1 - 2 * py, 2 * y - 1, trail[current].color);
    }
    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(paint);
    }
    function point(e: PointerEvent) {
      pointer =
        e.type === "pointerleave" || e.type === "pointercancel" ? undefined : e;
      schedule();
    }
    function reset() {
      pointer = undefined;
      schedule();
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    io.observe(el);
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    window.addEventListener("scroll", reset, { passive: true });
    document.addEventListener("visibilitychange", schedule);
    motion.addEventListener("change", reset);
    el.addEventListener("pointermove", point);
    el.addEventListener("pointerdown", point);
    el.addEventListener("pointercancel", point);
    el.addEventListener("pointerleave", point);
    el.addEventListener("focusin", reset);
    el.addEventListener("focusout", reset);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      scan?.destroy();
      window.removeEventListener("scroll", reset);
      document.removeEventListener("visibilitychange", schedule);
      motion.removeEventListener("change", reset);
      el.removeEventListener("pointermove", point);
      el.removeEventListener("pointerdown", point);
      el.removeEventListener("pointercancel", point);
      el.removeEventListener("pointerleave", point);
      el.removeEventListener("focusin", reset);
      el.removeEventListener("focusout", reset);
    };
  }, []);
  return { path, canvas };
}

export default function Courses({ completed = [] }: { completed?: number[] }) {
  const { path, canvas } = useCourseScan();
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
        <canvas className="trail-cloud" ref={canvas} aria-hidden="true" />
        <ol className="trail-stops" ref={path}>
          {trail.map((course, i) => {
            const n = completed[i] ?? 0;
            return (
              <li
                key={course.key}
                style={{ "--tone": course.color } as CSSProperties}
              >
                {i < trail.length - 1 && <CourseRiver />}
                <Link
                  className="trail-step"
                  href={course.href}
                  prefetch={false}
                >
                  <Beacon course={course} />
                  <span className="trail-copy">
                    <span className="trail-index">
                      {n === course.count ? (
                        <Check size={15} aria-label="Completed" />
                      ) : (
                        String(i + 1).padStart(2, "0")
                      )}
                    </span>
                    <span className="trail-name">{course.name}</span>
                    <span className="trail-count">
                      {n ? n + "/" + course.count + " complete" : label(course)}
                    </span>
                  </span>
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
        All courses <ArrowRight aria-hidden size={19} />
      </Link>
    </section>
  );
}
