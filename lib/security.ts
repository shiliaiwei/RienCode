import { NextResponse } from "next/server";

/** CSRF guard for mutating API routes: Origin (or Referer) must match Host. */
export function assertSameOrigin(req: Request): NextResponse | null {
  const host = req.headers.get("host");
  const origin = req.headers.get("origin") ?? req.headers.get("referer");
  if (!host || !origin)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    if (new URL(origin).host !== host)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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
