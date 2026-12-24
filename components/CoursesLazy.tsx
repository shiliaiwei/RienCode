"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";

const CourseSignal = dynamic(() => import("./lidar/CourseSignal"), {
  ssr: false,
  loading: () => <div className="trail-map" aria-hidden="true" />,
});
const CourseFinder = dynamic(() => import("./CourseFinder"), {
  ssr: false,
  loading: () => <FinderPlaceholder />,
});

function FinderPlaceholder() {
  return (
    <div className="trail-finder" aria-hidden="true">
      <div className="trail-input">
        <span style={{ paddingLeft: 2 }}>Search</span>
      </div>
      <button className="trail-all" tabIndex={-1}>
        All courses
      </button>
    </div>
  );
}

// Below-fold interactive pieces load only when they near the viewport, so
// they never compete with the hero LCP or first hydration.
function NearViewport({
  children,
  placeholder,
  margin = "300px",
}: {
  children: ReactNode;
  placeholder: ReactNode;
  margin?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let intersecting = false;
    // Load on real scroll intent, not merely because the section peeks
    // into a tall viewport during first paint.
    const check = () => {
      if (intersecting && window.scrollY > 40) {
        setNear(true);
        cleanup();
      }
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry.isIntersecting;
        check();
      },
      { rootMargin: margin },
    );
    const cleanup = () => {
      io.disconnect();
      window.removeEventListener("scroll", check);
    };
    io.observe(el);
    window.addEventListener("scroll", check, { passive: true });
    el.addEventListener("pointerdown", () => setNear(true), { once: true });
    return cleanup;
  }, [margin]);
  return near ? <>{children}</> : <div ref={host}>{placeholder}</div>;
}

export function LazyCourseSignal({ count }: { count: number }) {
  return (
    <NearViewport
      margin="0px"
      placeholder={<div className="trail-map" aria-hidden="true" />}
    >
      <CourseSignal count={count} />
    </NearViewport>
  );
}

export function LazyCourseFinder() {
  return (
    <NearViewport placeholder={<FinderPlaceholder />}>
      <CourseFinder />
    </NearViewport>
  );
}
