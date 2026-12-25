import { notFound } from "next/navigation";
import { catalog, trackFor } from "@/lib/path";
import CourseStudy from "@/components/CourseStudy";
import "../../../courses.css";

export default async function Lesson({
  params,
}: {
  params: Promise<{ course: string; step: string }>;
}) {
  const { course, step } = await params;
  const track = trackFor(course);
  const index = Number(step) - 1;
  if (!track || !catalog(course)[index] || String(index + 1) !== step)
    notFound();
  return <CourseStudy track={track} focus={index} reading />;
}
