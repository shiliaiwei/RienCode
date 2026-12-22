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
import { courseLink, lessonName, topic } from "@/lib/course-view";
import { courseProgress } from "@/lib/course-progress";
import { mission } from "@/lib/missions";
import { CourseHeader, TrackLogo, ProgressLine } from "@/components/LearningUI";
import {
  description,
  Example,
  ReferenceLinks,
  MissionList,
} from "@/components/LessonGuide";
import ReadingMark from "@/components/ReadingMark";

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
  const props = { track, index, drill };
  const back = courseLink(track, index);
  return (
    <main className="rc-public">
      <div className="rc-wrap">
        <CourseHeader track={track} profile={user}>
          <Link href={back}>{track.name}</Link>
        </CourseHeader>
        <article className="rc-reader">
          <ReadingMark id={id} owner={user?.id} />
          <header className="rc-titlebar">
            <div>
              <Link className="rc-row" href={back}>
                <TrackLogo track={track} />
                {topic(drill)} · Lesson {step} of {rows.length}
              </Link>
              <h1>
                {lessonName(drill)}
                {drill.term && <span> · {drill.term}</span>}
              </h1>
            </div>
            <Link
              className="rc-primary"
              prefetch={false}
              href={practiceAddress(course, index)}
              title={
                user?.id ? "Open the editor" : "Sign in to practice this lesson"
              }
            >
              <Code size={21} />
              {saved?.completed
                ? "Review hands-on"
                : saved?.startedAt
                  ? "Resume hands-on"
                  : "Start hands-on"}
              {user?.id ? (
                <ArrowRight size={17} aria-hidden />
              ) : (
                <LockSimple size={16} aria-hidden />
              )}
            </Link>
          </header>
          <div className="rc-reader-grid">
            <div>
              <p>{description(props)}</p>
              <Example {...props} />
              {course === "css" && index === 14 && (
                <p>
                  Try <code>font-family: Georgia, serif</code> to request
                  Georgia first. For this exercise, use the generic family on
                  its own.
                </p>
              )}
            </div>
            <aside>
              <div className="rc-panel">
                <MissionList
                  tasks={mission(course, index, drill).tasks}
                  steps={steps}
                />
                {marks ? (
                  <>
                    <ProgressLine
                      value={steps}
                      total={2}
                      label="Missions completed"
                    />
                    <span>
                      {steps} of 2 complete · {saved?.xpEarned ?? 0} XP earned
                    </span>
                  </>
                ) : (
                  <span>Progress unavailable</span>
                )}
              </div>
              <ReferenceLinks {...props} />
            </aside>
          </div>
          <nav aria-label="Lessons">
            <span>
              {index > 0 && (
                <Link
                  href={address(course, index - 1)}
                  aria-label="Previous lesson"
                  title="Previous lesson"
                >
                  <ArrowLeft size={21} aria-hidden />
                </Link>
              )}
            </span>
            <Link href={back} aria-label="All lessons" title="All lessons">
              <ListBullets size={22} aria-hidden />
            </Link>
            <span>
              {index + 1 < rows.length && (
                <Link
                  href={address(course, index + 1)}
                  aria-label="Next lesson"
                  title="Next lesson"
                >
                  <ArrowRight size={21} aria-hidden />
                </Link>
              )}
            </span>
          </nav>
        </article>
      </div>
    </main>
  );
}
