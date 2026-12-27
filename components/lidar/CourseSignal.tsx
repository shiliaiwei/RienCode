"use client";
import { useEffect, useRef, useId } from "react";
import { drawCourseMap } from "./course-scan";

// Smooth quadratic segments keep the waveform compact in the initial HTML.
function wave(row: number) {
  const peak = [445, 405, 640, 745, 525, 495, 730, 660][row % 8];
  const y = (x: number) => {
    const t = x / 1200;
    const envelope = Math.exp(-(((x - peak) / 137) ** 2));
    return Math.round(
      60 +
        13 * Math.sin(11 * t + row * 2) +
        8 * Math.sin(t * 19 + row) +
        36 * Math.sin((x - peak) / 18) * envelope,
    );
  };
  let path = "M0 " + y(0) + " Q";
  for (let x = 8; x < 1200; x += 16) {
    path +=
      x +
      " " +
      y(x) +
      " " +
      (x + 8) +
      " " +
      Math.round((y(x) + y(x + 16)) / 2) +
      " ";
  }
  return path;
}
const bands = [-5, -3, -1, 1, 3, 5];

export default function CourseSignal({ count }: { count: number }) {
  const prefix = useId();
  const map = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = map.current!,
      canvas = surface.current!;
    let frame = 0;
    function update() {
      cancelAnimationFrame(frame);
      if (el.hasAttribute("data-visible"))
        frame = requestAnimationFrame(() => drawCourseMap(canvas));
    }
    const resize = new ResizeObserver(update);
    const observer = new IntersectionObserver(([entry]) => {
      el.toggleAttribute("data-visible", entry.isIntersecting);
      update();
    });
    resize.observe(el);
    observer.observe(el);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div className="trail-map" ref={map} aria-hidden="true">
      <canvas ref={surface} />
      <div className="trail-waves">
        {Array.from({ length: Math.ceil(count / 3) - 1 }, (_, i) => {
          const id = prefix + "-wave-" + i;
          return (
            <div className="trail-crossing" key={i}>
              <svg
                viewBox="0 0 1200 120"
                preserveAspectRatio="none"
                fill="none"
                stroke="#29deca"
              >
                <defs>
                  <path id={id} d={wave(i)} pathLength="1000" />
                </defs>
                {bands.map((band) => (
                  <use
                    key={band}
                    href={"#" + id}
                    transform={`translate(${band * 2.6} ${band})`}
                    opacity={0.48 - Math.abs(band) * 0.055}
                  />
                ))}
                <use href={"#" + id} stroke="#74fff3" opacity=".74" />
                <use
                  href={"#" + id}
                  stroke="#cafff9"
                  strokeDasharray="1 8"
                  strokeWidth="2"
                />
                <use
                  href={"#" + id}
                  className="trail-pulse"
                  stroke="#00d5c8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="2 8 1 6 20 963"
                />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
}
