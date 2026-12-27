import { auth } from "@/auth";
import IntroCourse from "@/components/IntroCourse";
import { CourseHeader } from "@/components/LearningUI";
import { introductoryLesson } from "@/lib/intro-courses";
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
  const { lesson, part, mode } = await searchParams;
  if (!track) {
    const intro = introductoryLesson(course, lesson);
    if (!intro) notFound();
    return (
      <main className="rc-public path-page">
        <div className="rc-wrap">
          <CourseHeader
            profile={(await auth())?.user}
            returnTo={`/courses/${course}?lesson=${intro.step + 1}`}
          />
          <IntroCourse {...intro} />
        </div>
      </main>
    );
  }
  return (
    <CourseStudy
      track={track}
      focus={Number(lesson) - 1}
      partNumber={Number(part)}
      practice={mode === "practice"}
    />
  );
}
