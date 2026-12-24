import { auth } from "@/auth";
import type { Metadata } from "next";
import ValleyHome from "@/components/ValleyHome";
import Courses from "@/components/Courses";
import { courseProgress } from "@/lib/course-progress";
import { tracks, catalog, lessonId } from "@/lib/path";
import "./valley-home.css";
import "./course-atlas.css";

export const metadata: Metadata = {
  title: "RienCode | Learn to code with RienCode",
  description:
    "Start with HTML, CSS and JavaScript, then explore introductory lessons in C, C++, Python, React, Rust and PHP.",
};

export default async function Page() {
  const owner = (await auth())?.user?.id;
  const marks = await courseProgress(owner);
  const done = new Set(
    marks?.filter((item) => item.completed).map((item) => item.lessonId),
  );
  const completed = tracks.map(
    (track) =>
      catalog(track.key).filter((_, i) => done.has(lessonId(track.key, i)))
        .length,
  );
  return (
    <ValleyHome signedIn={!!owner}>
      <Courses completed={completed} />
    </ValleyHome>
  );
}
