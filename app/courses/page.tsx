import { randomInt } from "node:crypto";
import { shuffledParts } from "@/lib/hardware";
import { CourseShelf } from "@/components/Courses";
import CoursesClient from "@/components/CoursesClient";
import { CourseHeader } from "@/components/LearningUI";
import { auth } from "@/auth";
import { courseProgress } from "@/lib/course-progress";
import "../courses.css";

export default async function Page() {
  const user = (await auth())?.user;
  const marks = await courseProgress(user?.id);
  return (
    <main className="rc-public path-page library">
      <div className="rc-wrap">
        <CourseHeader profile={user} />
        <CoursesClient
          artwork={shuffledParts(randomInt)}
          marks={marks}
          owner={user?.id}
        >
          <CourseShelf marks={marks} />
        </CoursesClient>
      </div>
    </main>
  );
}
