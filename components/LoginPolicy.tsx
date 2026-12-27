"use client";

import { useRef } from "react";
import { policyVersion } from "@/lib/login-policy";
import { terms, privacy } from "@/lib/policy-copy";
export default function LoginPolicy({ notice = false }: { notice?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = notice ? "Privacy Policy" : "Terms of Service";
  const id = notice ? "privacy-title" : "terms-title";
  return (
    <>
      <button
        data-cli="text"
        className="policy-link"
        type="button"
        aria-haspopup="dialog"
        aria-label={title}
        onClick={() => {
          ref.current?.showModal();
          ref.current?.scrollTo(0, 0);
        }}
      >
        {notice ? title : "Terms"}
      </button>
      <dialog ref={ref} aria-labelledby={id} className="login-policy">
        <header>
          <h2 id={id}>{title}</h2>
          <button data-cli="compact" type="button" onClick={() => ref.current?.close()}>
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
          <p className="policy-full">
            <a
              href={notice ? "/legal/privacy" : "/legal/terms"}
              target="_blank"
              rel="noreferrer"
            >
              Read the full {title} (new tab)
            </a>
          </p>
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
