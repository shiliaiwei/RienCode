import { auth } from "@/auth";
import { notFound } from "next/navigation";
import Link from "@/components/LearningLink";
import {
  ArrowLeft,
  ArrowRight,
  Code,
  ListBullets,
  LockSimple,
} from "@phosphor-icons/react/dist/ssr";
import {
  catalog,
  trackFor,
  address,
  lessonId,
  practiceAddress,
} from "@/lib/path";
import { courseLink, lessonName } from "@/lib/course-view";
import { courseProgress } from "@/lib/course-progress";
import { partFor } from "@/lib/parts";
import { mission } from "@/lib/missions";
import { CourseHeader, ProgressLine } from "@/components/LearningUI";
import { Theory, MissionList } from "@/components/LessonGuide";
import ReadingMark from "@/components/ReadingMark";
import { Circuit, Processor } from "@/components/lidar/Circuit";
import "../../../courses.css";

export default async function Lesson({
  params,
}: {
  params: Promise<{ course: string; step: string }>;
}) {
  const { course, step } = await params,
    index = Number(step) - 1;
  const rows = catalog(course),
    track = trackFor(course),
    drill = rows[index];
  if (!track || !drill || String(index + 1) !== step) notFound();
  const user = (await auth())?.user,
    id = lessonId(course, index);
  const marks = await courseProgress(user?.id);
  const saved = marks?.find((m) => m.lessonId === id);
  const steps = saved?.steps ?? 0;
  const part = partFor(course, index);
  const back = courseLink(track, index);
  return (
    <main className="rc-public path-page">
      <div className="rc-wrap">
        <CourseHeader
          track={track}
          profile={user}
          returnTo={address(course, index)}
        >
          <Link href={back}>{track.name}</Link>
        </CourseHeader>
        <article className="lesson-reader">
          <ReadingMark id={id} owner={user?.id} />
          <header>
            <Circuit />
            <div>
              <Link className="path-label" href={back}>
                {track.name} · Part {part.number} · {part.name}
              </Link>
              <h1>
                {lessonName(drill)}
                {drill.term && <span> · {drill.term}</span>}
              </h1>
              <span>
                Theory · Lesson {index + 1} of {rows.length}
              </span>
            </div>
            <Processor language={track.key} />
          </header>
          <div className="rc-reader-grid">
            <div>
              <Theory track={track} index={index} drill={drill} />
              <details className="theory-check">
                <summary>{part.question}</summary>
                <p>{part.answer}</p>
              </details>
            </div>
            <aside className="rc-panel">
              <MissionList
                tasks={mission(course, index, drill).tasks}
                steps={steps}
              />
              {user?.id &&
                (marks ? (
                  <>
                    <ProgressLine
                      value={steps}
                      total={2}
                      label="Missions completed"
                    />
                    <small>
                      {steps} of 2 complete · {saved?.xpEarned ?? 0} XP earned
                    </small>
                  </>
                ) : (
                  <small>Progress unavailable</small>
                ))}
              <Link
                className="rc-primary"
                prefetch={false}
                href={practiceAddress(course, index)}
              >
                {user?.id ? <Code size={20} /> : <LockSimple size={18} />}
                {!user?.id
                  ? "Sign in for hands-on"
                  : saved?.completed
                    ? "Review codespace"
                    : saved?.startedAt
                      ? "Resume codespace"
                      : "Open codespace"}
                <ArrowRight size={18} />
              </Link>
            </aside>
          </div>
          <nav aria-label="Lessons">
            <span>
              {index > 0 && (
                <Link href={address(course, index - 1)}>
                  <ArrowLeft size={19} />
                  Previous
                </Link>
              )}
            </span>
            <Link href={back}>
              <ListBullets size={19} />
              Lessons
            </Link>
            {index + 1 < rows.length ? (
              <Link href={address(course, index + 1)}>
                Next
                <ArrowRight size={19} />
              </Link>
            ) : (
              <Link href="/courses">
                Courses
                <ArrowRight size={19} />
              </Link>
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}
