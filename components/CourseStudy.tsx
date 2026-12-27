import { auth } from "@/auth";
import { theoryHistory } from "@/lib/theory-history";
import { cookies } from "next/headers";
import { walkthrough } from "@/lib/walkthrough";
import { references } from "@/lib/references";
import { tokenize } from "@/lib/example-tokens";
import { filenames } from "@/lib/workspace";
import { courseParts, partFor } from "@/lib/parts";
import { address, practiceAddress, catalog, type Track } from "@/lib/path";
import { courseLink, outline } from "@/lib/course-view";
import { mission } from "@/lib/missions";
import { CourseHeader } from "./LearningUI";

import ReadingMark from "./ReadingMark";
import Link from "./LearningLink";
import Syllabus from "./Syllabus";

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
  const rows = outline(track.key);
  const history = user?.id
    ? await theoryHistory(
        user.id,
        rows.map((r) => r.id),
      )
    : null;
  const last = user?.id
    ? history?.last
    : (await cookies()).get("rc-reading-" + track.key)?.value;
  const candidates =
    courseParts(track.key)[(partNumber ?? 0) - 1]?.items ?? rows;
  const current =
    candidates.find((r) => r.index === focus) ??
    candidates.find((r) => r.id === last) ??
    candidates[0];
  const { index, id } = current;
  const part = partFor(track.key, index);
  const handsOn = practiceAddress(track.key, index);

  const drill = catalog(track.key)[index];
  const { definition, example } = mission(track.key, index, drill);
  const sample =
    track.key === "css"
      ? example.replace("{ ", "{\n  ").replace("; }", ";\n}")
      : example;
  const [source] = references(track, index, drill);
  const back = reading
    ? address(track.key, index)
    : courseLink(track, index, practice ? "practice" : "theory");
  return (
    <main
      className="rc-public path-page study"
      data-theory={history?.theme ?? "Brand"}
    >
      <div className="rc-wrap">
        <CourseHeader track={track} profile={user} returnTo={back} />
        <ReadingMark key={id} track={track.key} id={id} owner={user?.id} />
        <div className="study-bar">
          <Link className="study-language" href={"/courses/" + track.key}>
            <img
              src={`/logos/ascii/${track.symbol}.webp`}
              alt=""
              width={30}
              height={30}
            />
            {track.name}
          </Link>
          <a
            className="study-jump"
            href="#outline"
            aria-label={track.name + " course outline"}
          >
            <span>
              Lesson {index + 1} of {rows.length}
            </span>
          </a>
          <Link
            data-cli="primary"
            href={
              user?.id
                ? handsOn
                : "/login?callbackUrl=" + encodeURIComponent(handsOn)
            }
            prefetch={false}
            className="study-action"
          >
            Hands-on
          </Link>
        </div>
        <div className="study-layout">
          <Syllabus
            key={track.key}
            track={track}
            viewed={history?.viewed ?? []}
            unavailable={!!user?.id && !history}
            owner={user?.id}
            focus={index}
          />
          <article className="study-content">
            <div className="study-label">
              Part {part.number} · {part.name}
            </div>
            <h1>
              {current.name}
              {drill.term && <span> · {drill.term}</span>}
            </h1>
            <div className="theory-copy">
              <p>{definition}</p>
              <h2>How to write it</h2>
              <pre className="live-code" aria-label={filenames[track.key]}>
                <code>
                  {tokenize(track.key, sample).map((line, i) => (
                    <span key={i} className="theory-line">
                      {line.map(({ value, classes, start }) => (
                        <span className={classes} key={start}>
                          {value}
                        </span>
                      ))}
                    </span>
                  ))}
                </code>
              </pre>
              <h2>How it works</h2>
              <p>{walkthrough(track, index)}</p>
              <a
                className="reader-source"
                target="_blank"
                rel="noopener noreferrer"
                href={source.url}
              >
                {source.name}
              </a>
            </div>
            <nav aria-label="Lessons">
              {index > 0 && (
                <Link data-cli="compact" href={address(track.key, index - 1)}>
                  Previous
                </Link>
              )}
              <Link
                data-cli="action"
                href={
                  index + 1 < rows.length
                    ? address(track.key, index + 1)
                    : "/courses"
                }
              >
                {index + 1 < rows.length ? "Next lesson" : "All courses"}
              </Link>
            </nav>
          </article>
        </div>
      </div>
    </main>
  );
}
