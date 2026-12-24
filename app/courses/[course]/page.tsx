import IntroCourse from "@/components/IntroCourse";
import { introductions } from "@/lib/intro-courses";
import { notFound } from "next/navigation";
import { trackFor } from "@/lib/path";
import { auth } from "@/auth";
import { courseProgress } from "@/lib/course-progress";
import { CourseHeader } from "@/components/LearningUI";
import Syllabus from "@/components/Syllabus";
import "../../courses.css";
export default async function Course({
  params,
  searchParams,
}: {
  params: Promise<{ course: string }>;
  searchParams: Promise<{ lesson?: string }>;
}) {
  const { course } = await params;
  const track = trackFor(course);
  const intro = introductions.find((item) => item.key === course);
  if (!track && !intro) notFound();
  const user = (await auth())?.user;
  const chosen = Number((await searchParams).lesson) - 1;
  if (intro) {
    const step = Number.isInteger(chosen) && intro.lessons[chosen] ? chosen : 0;
    return (
      <main className="rc-public path-page">
        <div className="rc-wrap">
          <CourseHeader profile={user} />
          <IntroCourse course={intro} step={step} />
        </div>
      </main>
    );
  }
  if (!track) notFound();
  const marks = await courseProgress(user?.id);
  return (
    <main className="rc-public path-page">
      <div className="rc-wrap">
        <CourseHeader track={track} profile={user} />
        <Syllabus
          key={track.key + chosen}
          track={track}
          marks={marks}
          owner={user?.id}
          focus={Number.isInteger(chosen) ? chosen : -1}
        />
      </div>
    </main>
  );
}
