import { NextResponse } from "next/server";

/** CSRF guard for mutating API routes: Origin (or Referer) must match Host. */
export function assertSameOrigin(req: Request): NextResponse | null {
  const host = req.headers.get("host");
  const origin = req.headers.get("origin") ?? req.headers.get("referer");
  if (!host || !origin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    if (new URL(origin).host !== host) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}

/** Parse a JSON body with content-type and size limits. Returns null on bad input. */
export async function readJsonBody(req: Request, maxBytes = 32768): Promise<Record<string, unknown> | null> {
  const type = req.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) return null;
  const text = await req.text().catch(() => "");
  if (!text || text.length > maxBytes) return null;
  try {
    const body = JSON.parse(text);
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}
