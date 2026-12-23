"use client";
import { useState } from "react";
import { Button } from "@cloudflare/kumo";
export default function PasswordLogin({ target }: { target: string }) {
  const [busy, setBusy] = useState(false);
  const [message, say] = useState("");
  return (
    <form
      className="email-login"
      onSubmit={async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(e.currentTarget));
        setBusy(true);
        say("");
        try {
          const response = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          if (response.ok || response.status === 409) {
            window.location.assign(target);
            return;
          }
          say(
            response.status === 429
              ? "Too many attempts. Try again in 15 minutes."
              : response.status === 401
                ? "Wrong email or RienCode password. No password yet? Continue with Google or GitHub, then set one in Settings."
                : "Sign-in unavailable. Try again later.",
          );
        } catch {
          say("Check your connection and retry.");
        } finally {
          setBusy(false);
        }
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
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={128}
        />
      </label>
      <small>
        RienCode password only, set in Settings after Google or GitHub
        sign-in.
      </small>
      {message && <p role="alert">{message}</p>}
      <Button type="submit" variant="primary" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
