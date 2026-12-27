"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const CourseSignal = dynamic(() => import("./lidar/CourseSignal"), {
  ssr: false,
  loading: () => null,
});

// Mount only the decoration lazily. Search and course links work on first paint.
export function LazyCourseSignal({ count }: { count: number }) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const target = host.current;
    if (!target || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  return visible ? (
    <CourseSignal count={count} />
  ) : (
    <div className="trail-map" aria-hidden="true" ref={host} />
  );
}
