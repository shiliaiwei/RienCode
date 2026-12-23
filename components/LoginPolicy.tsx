"use client";

import { useRef } from "react";
import { policyVersion } from "@/lib/login-policy";

const terms = [
  [
    "Your account",
    "Use your own account and keep your sign-in details private. If you need permission from a parent, guardian or school, get it before signing in.",
  ],
  [
    "Fair use",
    "Practice honestly. Don’t copy another learner’s work, manipulate scores, probe accounts, bypass limits or interfere with the service.",
  ],
  [
    "Your code",
    "You keep your rights to your work. You allow RienCode to store, display and check it to provide lessons and progress tracking. Only submit content you can share. Keep secrets out of your code.",
  ],
  [
    "Learning materials",
    "Use the lessons for personal study. Respect authors’ rights and any open-source licenses. Ask before republishing course materials.",
  ],
  [
    "Access and changes",
    "You can stop using RienCode at any time. We may restrict access for misuse or security risks. Lessons and features can change. We’ll show updated terms here for review when you sign in.",
  ],
  [
    "Availability",
    "We can’t promise uninterrupted access, error-free content or specific learning outcomes. Keep a copy of important work. Nothing here limits rights you have under applicable law.",
  ],
];

const privacy = [
  [
    "Account and sign-in",
    "Google or GitHub shares your account ID, email, name and photo. We store provider tokens for account access and verification. If you set a RienCode password, we store a salted hash. Never enter your Google or GitHub password here.",
  ],
  [
    "Learning",
    "We save code, progress, activity time, scores, rewards and preferences to sync your work and show your dashboard. Signed-in activity includes lesson views, attempts, hints and runs.",
  ],
  [
    "Visibility",
    "New profiles start private. If you enable rankings in Settings → Privacy, others can see your display name, username, photo, level and score. League rankings use your alias. Region sharing can include you in city totals. Your email stays off leaderboards.",
  ],
  [
    "Cookies and security",
    "Cookies keep you signed in and protect sign-in requests. Browser storage remembers preferences. We use protected identifiers derived from your IP and email to limit attempts in 15-minute windows.",
  ],
  [
    "Service providers",
    "Vercel hosts the site and Neon stores account and learning records. Your chosen sign-in provider processes authentication under its own policy. These services may process data outside your country.",
  ],
  [
    "Retention and control",
    "We keep your account and work while your account is active. Sessions last up to 30 days between renewals. Expired login counters are cleared periodically. Change your details in Settings or request access, correction or deletion below.",
  ],
];

export default function LoginPolicy({ notice = false }: { notice?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = notice ? "Privacy Policy" : "Terms of Service";
  const id = notice ? "privacy-title" : "terms-title";
  return (
    <>
      <button
        className="policy-link"
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          ref.current?.showModal();
          ref.current?.scrollTo(0, 0);
        }}
      >
        {title}
      </button>
      <dialog ref={ref} aria-labelledby={id} className="login-policy">
        <header>
          <h2 id={id}>{title}</h2>
          <button type="button" onClick={() => ref.current?.close()}>
            Close
          </button>
        </header>
        <article>
          <time dateTime={policyVersion}>Effective 23 December 2026</time>
          <p className="policy-summary">
            {notice
              ? "We save your work and protect your account. You choose what appears publicly."
              : "Learn fairly, keep your account safe and respect other people’s work."}
          </p>
          {(notice ? privacy : terms).map(([heading, text]) => (
            <section key={heading}>
              <h3>{heading}</h3>
              <p>{text}</p>
            </section>
          ))}
          <h3>Contact RienCode</h3>
          <p>
            Ask for a private reply through{" "}
            <a
              href="https://github.com/shiliaiwei/riencode/issues/new"
              target="_blank"
              rel="noreferrer"
            >
              RienCode support on GitHub
            </a>
            . Requests there are public. Don’t post personal information or
            account details.
          </p>
        </article>
      </dialog>
    </>
  );
}
