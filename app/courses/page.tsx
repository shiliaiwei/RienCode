import KumoShell from "@/components/KumoShell";
import CoursesClient from "@/components/CoursesClient";
import { auth } from "@/auth";
import { courseProgress } from "@/lib/course-progress";
import "../valley-home.css";
import "../courses.css";
export default async function Page() {
  const owner = (await auth())?.user?.id;
  return (
    <KumoShell title="Courses">
      <CoursesClient marks={await courseProgress(owner)} owner={owner} />
    </KumoShell>
  );
}
