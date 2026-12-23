import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { clientKey, reserve } from "@/lib/login-limit";

// Separate from failed sign-ins. Refreshes must never lock an account.
export async function middleware(req: NextRequest) {
  if (!db || !process.env.AUTH_SECRET) return NextResponse.next();
  const { retry } = await reserve(db, "page:" + clientKey(req), 240);
  if (!retry) return NextResponse.next();
  return new NextResponse(
    "Too many page requests. Retry in " + retry + " seconds.",
    {
      status: 429,
      headers: { "Retry-After": String(retry), "Cache-Control": "no-store" },
    },
  );
}
export const config = { matcher: "/login", runtime: "nodejs" };
