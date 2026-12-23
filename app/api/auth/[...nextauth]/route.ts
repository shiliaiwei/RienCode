import type { NextRequest } from "next/server";
import { handlers } from "@/auth";

// Provider starts go through /api/login. Keep Auth.js CSRF checks for its
// remaining POST actions and state + PKCE checks on the GET callbacks.
export const GET = handlers.GET;
export function POST(req: NextRequest) {
  if (
    !["/api/auth/signout", "/api/auth/session"].includes(req.nextUrl.pathname)
  )
    return Response.json(
      { ok: false },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  return handlers.POST(req);
}
