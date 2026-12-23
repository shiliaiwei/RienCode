// The UI must send the version the learner actually reviewed.
export const policyVersion = "2026-12-23";

export function loginInput(body: Record<string, unknown> | null) {
  if (!body || body.accepted !== policyVersion) return null;
  const { provider, target, email, password } = body;
  if (provider === "google" || provider === "github") {
    if (
      typeof target !== "string" ||
      target.length > 256 ||
      Object.keys(body).some(
        (k) => !["accepted", "provider", "target"].includes(k),
      )
    )
      return null;
    return { provider, target } as const;
  }
  if (
    Object.keys(body).some(
      (k) => !["accepted", "email", "password"].includes(k),
    ) ||
    typeof email !== "string" ||
    email.length > 254 ||
    typeof password !== "string" ||
    !password ||
    password.length > 128
  )
    return null;
  const address = email.trim().toLowerCase();
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(address) ||
    /[\x00-\x1f\x7f]/.test(address)
  )
    return null;
  return { provider: "password", email: address, password } as const;
}
