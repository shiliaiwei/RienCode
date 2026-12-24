"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, List, MagnifyingGlass, X } from "@phosphor-icons/react";
import { trail, findCourses } from "@/lib/course-trail";

type Stop = (typeof trail)[number];
const label = (course: Stop) =>
  course.count + (course.intro ? " intro lessons" : " lessons");

export default function CourseFinder() {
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
                <Image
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

