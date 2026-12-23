import { notFound } from "next/navigation";
import { trackFor } from "@/lib/path";
import { auth } from "@/auth";
import { courseProgress } from "@/lib/course-progress";
import { CourseHeader } from "@/components/LearningUI";
import Syllabus from "@/components/Syllabus";
import "../../valley-home.css";
import "../../courses.css";
export default async function Course({
  params,
  searchParams,
}: {
  params: Promise<{ course: string }>;
  searchParams: Promise<{ lesson?: string }>;
}) {
  const track = trackFor((await params).course);
  if (!track) notFound();
  const user = (await auth())?.user;
  const chosen = Number((await searchParams).lesson) - 1;
  const marks = await courseProgress(user?.id);
  return (
    <main className="rc-public rc-course-page">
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
