import { User } from "@phosphor-icons/react/dist/ssr";
import { auth } from "@/auth";
import type { Metadata } from "next";
import { Suspense, cache } from "react";
import ValleyHome from "@/components/ValleyHome";
import Courses from "@/components/Courses";
import { courseProgress } from "@/lib/course-progress";
import { tracks, catalog, lessonId } from "@/lib/path";
import "./valley-home.css";
import "./course-atlas.css";

export const metadata: Metadata = {
  title: "RienCode | Learn to code with RienCode",
  description:
    "Start with HTML, CSS and JavaScript, then explore introductory lessons in C, C++, Python, React, Rust and PHP.",
};

// The shell (headline + hero) must paint without waiting for the database
// session or progress rows. Only the account link and course counts stream.
const owner = cache(async () => (await auth())?.user);
const ownerId = cache(async () => (await owner())?.id);

function SignIn() {
  return (
    <a
      className="rc-account-link"
      href="/login"
      aria-label="Sign in"
      title="Sign in"
    >
      <User size={21} aria-hidden />
    </a>
  );
}

async function AccountLink() {
  const user = await owner();
  if (!user?.id) return <SignIn />;
  const name = user.name || "Profile";
  return (
    <a
      className="rc-account-link rc-profile-link"
      href="/profile"
      aria-label={`Profile, ${name}`}
      title={name}
    >
      <span className="rc-profile-avatar" aria-hidden="true">
        {user.image ? (
          <img src={user.image} alt="" referrerPolicy="no-referrer" />
        ) : (
          Array.from(name)[0]?.toUpperCase()
        )}
      </span>
    </a>
  );
}

async function HomeCourses() {
  const owner = await ownerId();
  const marks = await courseProgress(owner);
  const byLesson = new Map(marks?.map((mark) => [mark.lessonId, mark]));
  const progress = tracks.map(({ key }) => {
    const lessons = catalog(key);
    const saved = lessons.map((_, i) => byLesson.get(lessonId(key, i)));
    if (
      !saved.some(
        (mark) =>
          mark &&
          (mark.startedAt || mark.completed || mark.steps || mark.attempts),
      )
    )
      return null;
    return Math.round(
      (100 * saved.filter((mark) => mark?.completed).length) / lessons.length,
    );
  });
  return <Courses progress={progress} />;
}

export default function Page() {
  return (
    <ValleyHome
      account={
        <Suspense fallback={<SignIn />}>
          <AccountLink />
        </Suspense>
      }
    >
      <Suspense
        fallback={
          <section className="course-trail" aria-hidden="true">
            <div className="trail-title rc-width">
              <h2>
                Courses<span>.</span>
              </h2>
            </div>
            <div style={{ minHeight: "72vh" }} />
          </section>
        }
      >
        <HomeCourses />
      </Suspense>
    </ValleyHome>
  );
}
