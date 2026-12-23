import PasswordLogin from "@/components/PasswordLogin";
import { Circuit } from "@/components/lidar/Circuit";
import Link from "@/components/LearningLink";
import { Brand, TrackLogo } from "@/components/LearningUI";
import { Button } from "@cloudflare/kumo";
import { auth, signIn } from "@/auth";
import { redirect } from "next/navigation";
import { MarkGithubIcon } from "@primer/octicons-react";
import { BookOpen, ArrowRight } from "@phosphor-icons/react/dist/ssr";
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
      <Circuit />
      <section className="rc-panel" aria-labelledby="sign-in-heading">
        <Brand />
        <h1 id="sign-in-heading">
          {lesson ? "Sign in to practice" : "Sign in to RienCode"}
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
        <span className="login-divider">or</span>
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: target });
          }}
        >
          <Button variant="secondary" type="submit">
            <img src="/logos/google.svg" alt="" width={19} height={19} />
            Continue with Google
          </Button>
        </form>
        <form
          action={async () => {
            "use server";
            await signIn("github", { redirectTo: target });
          }}
        >
          <Button variant="secondary" type="submit">
            <MarkGithubIcon size={19} />
            Continue with GitHub
          </Button>
        </form>
        <Link className="rc-read-free" href={lesson?.theory ?? "/courses"}>
          <BookOpen size={19} aria-hidden />
          {lesson ? "Read theory for free" : "Browse free lessons"}
          <ArrowRight size={16} aria-hidden />
        </Link>
      </section>
    </main>
  );
}
