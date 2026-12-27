"use client";

import { useRef, useState } from "react";
import { MarkGithubIcon } from "@primer/octicons-react";
import { policyVersion } from "@/lib/login-policy";
import LoginPolicy from "./LoginPolicy";

type Method = "google" | "github" | "password";

export default function PasswordLogin({ target }: { target: string }) {
  const [busy, setBusy] = useState<Method | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [message, say] = useState("");
  const consent = useRef<HTMLInputElement>(null);

  async function start(method: Method, data?: FormData) {
    if (busy) return;
    if (!consent.current?.checked) {
      consent.current?.reportValidity();
      return;
    }
    setBusy(method);
    say("");
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accepted: policyVersion,
          ...(data
            ? { email: data.get("email"), password: data.get("password") }
            : { provider: method, target }),
        }),
      });
      if (response.status === 409) {
        window.location.assign(target);
        return;
      }
      if (response.ok) {
        const result = await response.json();
        window.location.assign(method === "password" ? target : result.url);
        return;
      }
      if (response.status === 429) {
        const time = new Date(
          Date.now() +
            1000 * (Number(response.headers.get("Retry-After")) || 900),
        );
        say(
          "Too many attempts. Try again at " + time.toLocaleTimeString() + ".",
        );
      } else if (response.status === 401) {
        say(
          "Check your email and password. New here? Sign in with Google or GitHub, then set a password in Settings.",
        );
      } else if (response.status === 403)
        say("Refresh the page and review the terms again.");
      else if (response.status === 400) say("Check your sign-in details.");
      else say("Sign-in unavailable. Try again later.");
    } catch {
      say("Check your connection and retry.");
    }
    setBusy(null);
  }

  const disabled = !accepted || !!busy;
  return (
    <div className="login-methods" aria-busy={!!busy}>
      <div className="login-consent">
        <input
          ref={consent}
          id="accept-policy"
          type="checkbox"
          required
          disabled={!!busy}
          aria-labelledby="accept-label"
          checked={accepted}
          onChange={(event) => setAccepted(event.target.checked)}
        />
        <div id="accept-label">
          <label htmlFor="accept-policy">I agree to the </label>
          <LoginPolicy />
          <label htmlFor="accept-policy"> and </label>
          <LoginPolicy notice />.
        </div>
      </div>
      <div className="login-providers">
        <button
          type="button"
          disabled={disabled}
          aria-label="Sign in with Google"
          title="Sign in with Google"
          onClick={() => start("google")}
        >
          <img src="/logos/google.svg" alt="" width={44} height={44} />
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-label="Sign in with GitHub"
          title="Sign in with GitHub"
          onClick={() => start("github")}
        >
          <MarkGithubIcon size={44} aria-hidden />
        </button>
      </div>
      <span className="login-divider">or</span>
      <form
        className="email-login"
        method="post"
        action="/api/login"
        onSubmit={(e) => {
          e.preventDefault();
          void start("password", new FormData(e.currentTarget));
        }}
      >
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="username"
            required
            maxLength={254}
          />
        </label>
        <div className="login-password">
          <label htmlFor="login-password">RienCode password</label>
          <details>
            <summary>First time?</summary>
            <p id="password-hint">
              Sign in with Google or GitHub first. Set your RienCode password in
              Settings → Security.
            </p>
          </details>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={128}
            aria-describedby="password-hint"
          />
        </div>
        {message && <p role="alert">{message}</p>}
        <button data-cli="primary" type="submit" disabled={disabled}>
          {busy === "password" ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
