import PasswordLogin from "@/components/PasswordLogin";
import LoginTerrain from "./LoginTerrain";
import Link from "@/components/LearningLink";
import Image from "next/image";
import { TrackLogo } from "@/components/LearningUI";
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
      <header className="login-top">
        <Link className="rc-brand" href="/">
          <Image
            src="/logo-primary.png"
            priority
            width={40}
            height={40}
            alt=""
          />
          RienCode
        </Link>
        <Link className="rc-read-free" href={lesson?.theory ?? "/courses"}>
          {lesson ? "Read theory" : "Courses"}{" "}
          <svg
            aria-hidden
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 8h10M8 3l5 5-5 5" />
          </svg>
        </Link>
      </header>
      <div className="login-stage">
        <LoginTerrain />
        <section className="login-card" aria-labelledby="sign-in-heading">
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
          {error && <p role="alert">Sign-in failed. Try your usual account.</p>}
          <PasswordLogin target={target} />
        </section>
      </div>
      <footer className="login-bottom">
        <a href="/legal/privacy">Privacy Policy</a>
        <a href="/legal/terms">Terms of Service</a>
      </footer>
    </main>
  );
}
