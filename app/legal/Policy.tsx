import { Brand } from "@/components/LearningUI";
import { terms, privacy } from "@/lib/policy-copy";
import { policyVersion } from "@/lib/login-policy";
import "./policy.css";

const privacyDetails = [
  "After a verified provider sign-in, you can set a separate password in Settings → Security. The generator runs in your browser. Copy puts the password on your device’s clipboard. Save it in a password manager and clear the clipboard, especially on a shared device.",
  "You can read course theory without an account. Signed-in practice connects submitted work and learning events to your account. Hiding activity on your dashboard changes what you see there. It does not erase previously saved records or stop progress tracking.",
  "A public profile can show your bio, skills, interests and learning statistics. Collection and region sharing have separate controls. Your university or institute selection stays private. Avoid entering your email, phone number or address in public fields. Switching back to private cannot recall copies already made by other people.",
  "Your browser may also remember saved courses and when you last saw a change-limit reminder. On a shared device, sign out and clear site data when you finish. Clearing browser data does not delete records saved to your account.",
  "When your provider photo appears, your browser can request it from Google or GitHub. To display a RienCode avatar instead, choose one in Settings → Photo. We keep your provider photo available so you can switch back.",
  "You can update profile information, clear your institution or turn off sharing in Settings. For a request about stored records, use the contact instructions below. We may need to confirm account ownership before releasing or deleting information.",
];

const termsDetails = [
  "Use Google or GitHub for first access. Use the email sign-in form only after setting your RienCode password. If you think someone else has access, secure your provider account and change your RienCode password. Saving a new password signs out other RienCode sessions.",
  "Use the workspace for course exercises. Do not submit harmful code, automate attempts to gain points, impersonate someone on the leaderboard or try to access another person’s account. Respect the privacy choices of other learners.",
  "Use examples or test data in exercises. Remove API keys, passwords, private repository content and other people’s personal information before running or saving a project. If you accidentally share a credential, replace it with the service that issued it.",
  "You may follow public theory lessons without signing in. Sign in for hands-on work and saved progress. When a lesson links to outside documentation or software, the other site’s terms and licenses apply there.",
  "The date on this page identifies the version available at sign-in. Read the sign-in notice before continuing. If you disagree, leave the box unchecked. Public lessons remain available without signing in.",
  "Scores and rankings describe activity on RienCode. They do not provide academic credit or professional certification. Save important projects separately before making changes or leaving the service.",
];

export default function Policy({ notice = false }: { notice?: boolean }) {
  const title = notice ? "Privacy Policy" : "Terms of Service";
  const sections = notice ? privacy : terms;
  const details = notice ? privacyDetails : termsDetails;
  return (
    <div className="rc-public legal" id="top">
      <header>
        <Brand />
        <a data-cli="nav" href="/login">Sign in</a>
      </header>
      <main>
        <time dateTime={policyVersion}>Effective 23 December 2026</time>
        <h1>{title}</h1>
        <p>
          {notice
            ? "Your profile starts private. Here’s what RienCode stores, who can see it and how to change it."
            : "These terms explain how to use RienCode, from your first lesson to sharing your progress."}
        </p>
        <div className="legal-body">
          <nav aria-label="On this page">
            {sections.map(([heading], i) => (
              <a key={heading} href={"#section-" + i}>
                {heading}
              </a>
            ))}
            <a href="#contact">Contact RienCode</a>
          </nav>
          <article>
            {sections.map(([heading, body], i) => (
              <section key={heading} id={"section-" + i}>
                <h2>{heading}</h2>
                <p>{body}</p>
                <p>{details[i]}</p>
              </section>
            ))}
            <section id="contact">
              <h2>Contact RienCode</h2>
              <p>
                Use{" "}
                <a
                  href="https://github.com/shiliaiwei/riencode/issues/new"
                  rel="noreferrer"
                >
                  RienCode support on GitHub
                </a>{" "}
                to ask for a private way to follow up. GitHub issues are public.
                Leave out names, email addresses, screenshots of your account
                and other personal details. Never share a password or
                verification code.
              </p>
            </section>
          </article>
        </div>
      </main>
      <footer>
        <a href="/legal/privacy" aria-current={notice ? "page" : undefined}>
          Privacy Policy
        </a>
        <a href="/legal/terms" aria-current={!notice ? "page" : undefined}>
          Terms of Service
        </a>
        <a data-cli="nav" href="#top">Back to top</a>
      </footer>
    </div>
  );
}
