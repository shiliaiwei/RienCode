"use client";
import { useRef, useState } from "react";
import { Copy, Key } from "@phosphor-icons/react";

const alphabet =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

export default function NewPassword() {
  const password = useRef<HTMLInputElement>(null);
  const confirmation = useRef<HTMLInputElement>(null);
  const [generated, setGenerated] = useState(false);
  const [status, report] = useState("");
  function reset() {
    setGenerated(false);
    report("");
  }
  function generate() {
    if (!password.current || !confirmation.current) return;
    // All 64 characters are equally likely. Keep the value only in the form.
    const bytes = crypto.getRandomValues(new Uint8Array(24));
    const value = Array.from(bytes, (byte) => alphabet[byte & 63]).join("");
    password.current.value = value;
    confirmation.current.value = value;
    setGenerated(true);
    report(
      "Generated 24 characters. Save a copy in your password manager before submitting.",
    );
  }
  async function copy() {
    const field = password.current;
    if (!field?.value) return;
    try {
      await navigator.clipboard.writeText(field.value);
      report(
        "Copied. Paste it into your password manager, then clear your clipboard.",
      );
    } catch {
      field.focus();
      field.select();
      report(
        "Clipboard unavailable. Use your password manager to save the new password.",
      );
    }
  }
  return (
    <>
      <label>
        New password
        <input
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={15}
          maxLength={128}
          placeholder="15–128 characters"
          ref={password}
          onInput={reset}
          required
        />
      </label>
      <div className="pref-generator">
        <button type="button" onClick={generate}>
          <Key size={16} />
          Generate password
        </button>
        {generated && (
          <button type="button" onClick={copy}>
            <Copy size={16} />
            Copy
          </button>
        )}
        {status && <small role="status">{status}</small>}
      </div>
      <label>
        Confirm password
        <input
          type="password"
          name="confirm"
          autoComplete="new-password"
          minLength={15}
          maxLength={128}
          ref={confirmation}
          onInput={reset}
          required
        />
      </label>
    </>
  );
}
