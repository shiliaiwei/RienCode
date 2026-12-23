import { NextResponse } from "next/server";

/** CSRF guard for mutating API routes: Origin (or Referer) must match Host. */
export function assertSameOrigin(req: Request): NextResponse | null {
  const host = req.headers.get("host");
  const explicit = req.headers.get("origin");
  const source = explicit ?? req.headers.get("referer");
  const forbidden = () => NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const site = req.headers.get("sec-fetch-site");
  if (!host || !source || (site && site !== "same-origin")) return forbidden();
  try {
    const protocol = process.env.VERCEL === "1" ? "https:" : new URL(req.url).protocol;
    const target = new URL(protocol + "//" + host);
    const origin = new URL(source);
    // Compare the complete origin, not just hostname/port; reject credentials,
    // malformed Origin headers and opaque sandboxed origins.
    if (!["http:", "https:"].includes(protocol) || target.username || target.password || target.pathname !== "/" || target.search || target.hash ||
        origin.username || origin.password || origin.origin !== target.origin ||
        (explicit !== null && explicit !== origin.origin)) return forbidden();
  } catch {
    return forbidden();
  }
  return null;
}

/** Parse a JSON body with content-type and size limits. Returns null on bad input. */
export async function readJsonBody(
  req: Request,
  maxBytes = 32768,
): Promise<Record<string, unknown> | null> {
  const type = req.headers.get("content-type") ?? "";
  if (
    type.split(";")[0].trim().toLowerCase() !== "application/json" ||
    Number(req.headers.get("content-length")) > maxBytes ||
    !req.body
  )
    return null;
  // Enforce the byte ceiling even for chunked bodies with no Content-Length.
  const reader = req.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0,
    text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        void reader.cancel().catch(() => {});
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    const body = JSON.parse(text + decoder.decode());
    return body && typeof body === "object" && !Array.isArray(body)
      ? body
      : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}
