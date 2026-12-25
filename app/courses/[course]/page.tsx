import { introductions } from "@/lib/intro-courses";
import { notFound } from "next/navigation";
import { trackFor } from "@/lib/path";
import CourseStudy from "@/components/CourseStudy";
import "../../courses.css";

export default async function Course({
  params,
  searchParams,
}: {
  params: Promise<{ course: string }>;
  searchParams: Promise<{ lesson?: string; part?: string; mode?: string }>;
}) {
  const { course } = await params;
  const track = trackFor(course);
  if (!track) {
    if (introductions.some((item) => item.key === course)) return null;
    notFound();
  }
  const { lesson, part, mode } = await searchParams;
  return (
    <CourseStudy
      track={track}
      focus={Number(lesson) - 1}
      partNumber={Number(part)}
      practice={mode === "practice"}
    />
  );
}
