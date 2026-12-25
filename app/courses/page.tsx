import CoursesClient from "@/components/CoursesClient";
import { CourseHeader } from "@/components/LearningUI";
import { auth } from "@/auth";
import { courseProgress } from "@/lib/course-progress";
import "../courses.css";

export default async function Page() {
  const user = (await auth())?.user;
  return (
    <main className="rc-public path-page library">
      <div className="rc-wrap">
        <CourseHeader profile={user} />
        <CoursesClient
          marks={await courseProgress(user?.id)}
          owner={user?.id}
        />
      </div>
    </main>
  );
}
