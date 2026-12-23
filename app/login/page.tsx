import PasswordLogin from "@/components/PasswordLogin";
import LoginTerrain from "./LoginTerrain";
import Link from "@/components/LearningLink";
import { Brand, TrackLogo } from "@/components/LearningUI";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { loginDestination } from "@/lib/login-destination";
import "./login.css";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[]; error?: string }>;
}) {
  const { callbackUrl, error } = await searchParams;
  const { target, lesson } = loginDestination(callbackUrl);
  if ((await auth())?.user?.id) redirect(target);
  return (
    <main className="rc-sign-in rc-public">
      <LoginTerrain />
      <section className="rc-panel" aria-labelledby="sign-in-heading">
        <Brand />
        <h1 id="sign-in-heading">
          {lesson ? "Sign in to practice" : "Sign in"}
        </h1>
        {lesson && (
          <div className="rc-sign-lesson">
            <TrackLogo track={lesson.track} size={29} />
            <div>
              <span>
                {lesson.track.name} · Lesson {lesson.number}
              </span>
              <strong>{lesson.name}</strong>
            </div>
          </div>
        )}
        {error && (
          <p role="alert">
            Sign-in didn’t finish. Try again with the account you use for
            RienCode.
          </p>
        )}
        <PasswordLogin target={target} />
        <Link className="rc-read-free" href={lesson?.theory ?? "/courses"}>
          {lesson ? "Read theory for free" : "Browse free lessons"}
        </Link>
      </section>
    </main>
  );
}
