import { auth } from "@/auth";
import { courseProgress } from "@/lib/course-progress";
import { courseParts, partFor } from "@/lib/parts";
import { address, practiceAddress, catalog, type Track } from "@/lib/path";
import { courseLink, outline } from "@/lib/course-view";
import { mission } from "@/lib/missions";
import { CourseHeader } from "./LearningUI";
import { Theory, MissionList } from "./LessonGuide";
import ReadingMark from "./ReadingMark";
import Link from "./LearningLink";
import Syllabus from "./Syllabus";
import { Code, ArrowRight, ArrowLeft } from "@phosphor-icons/react/dist/ssr";

export default async function CourseStudy({
  track,
  focus,
  partNumber,
  reading = false,
  practice = false,
}: {
  track: Track;
  focus: number;
  partNumber?: number;
  reading?: boolean;
  practice?: boolean;
}) {
  const user = (await auth())?.user;
  const marks = await courseProgress(user?.id);
  const rows = outline(track.key);
  const candidates =
    courseParts(track.key)[(partNumber ?? 0) - 1]?.items ?? rows;
  const progress =
    marks?.filter((m) => candidates.some((r) => r.id === m.lessonId)) ?? [];
  const resume =
    progress.find((m) => !m.completed && m.startedAt) ??
    progress.find((m) => !m.completed);
  const current =
    candidates.find((r) => r.index === focus) ??
    candidates.find((r) => r.id === resume?.lessonId) ??
    candidates.find(
      (r) => !progress.some((m) => m.lessonId === r.id && m.completed),
    ) ??
    candidates[0];
  const { index, id } = current;
  const part = partFor(track.key, index);
  const saved = progress.find((m) => m.lessonId === id);
  const drill = catalog(track.key)[index];
  const back = reading
    ? address(track.key, index)
    : courseLink(track, index, practice ? "practice" : "theory");
  return (
    <main className="rc-public path-page study">
      <div className="rc-wrap">
        <CourseHeader track={track} profile={user} returnTo={back} />
        {reading && <ReadingMark id={id} owner={user?.id} />}
        <div className="study-bar">
          <img
            src={`/logos/${track.symbol}-original.svg`}
            width={44}
            height={44}
            alt=""
          />
          <a
            className="study-jump"
            href="#outline"
            aria-label={track.name + " course outline"}
          >
            <strong>{track.name}</strong>
            <span>
              Lesson {index + 1} of {rows.length}
            </span>
          </a>
          <Link
            href={practiceAddress(track.key, index)}
            prefetch={false}
            className="study-action"
          >
            <Code size={20} />
            Hands-on
          </Link>
        </div>
        <div className="study-layout">
          <Syllabus
            key={track.key}
            track={track}
            marks={marks}
            owner={user?.id}
            focus={index}
            practice={practice}
          />
          <article className="study-content">
            <div className="study-label">
              Part {part.number} · {part.name}
            </div>
            <h1>
              {current.name}
              {drill.term && <span> · {drill.term}</span>}
            </h1>
            <Theory track={track} index={index} drill={drill} />
            <section className="study-check">
              <h2>Quick check</h2>
              <strong>{part.question}</strong>
              <p>{part.answer}</p>
            </section>
            <MissionList
              tasks={mission(track.key, index, drill).tasks}
              steps={saved?.steps ?? 0}
            />
            {user?.id ? (
              <p>
                {marks
                  ? `${saved?.steps ?? 0} of 2 complete · ${saved?.xpEarned ?? 0} XP earned`
                  : "Progress unavailable"}
              </p>
            ) : (
              <p>Sign in when you’re ready to practice and earn XP.</p>
            )}
            <nav aria-label="Lessons">
              {index > 0 && (
                <Link href={address(track.key, index - 1)}>
                  <ArrowLeft size={17} /> Previous
                </Link>
              )}
              <Link
                href={
                  index + 1 < rows.length
                    ? address(track.key, index + 1)
                    : "/courses"
                }
              >
                {index + 1 < rows.length ? "Next lesson" : "All courses"}{" "}
                <ArrowRight size={17} />
              </Link>
            </nav>
          </article>
        </div>
      </div>
    </main>
  );
}
