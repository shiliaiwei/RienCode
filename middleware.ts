import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIES = [
  "authjs.session-token",
  "__Secure-authjs.session-token",
  "next-auth.session-token",
  "__Secure-next-auth.session-token",
];

/**
 * Fast gate for app pages: no session cookie -> login with callbackUrl.
 * The page server check (lib/require-auth) validates the session itself,
 * so a stale/forged cookie still cannot access protected content.
 * Homepage `/` (blank) and `/login` stay public.
 */
export function middleware(request: NextRequest) {
  const hasSessionCookie = SESSION_COOKIES.some((name) => request.cookies.has(name));
  if (hasSessionCookie) return NextResponse.next();
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/learn/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/courses/:path*",
    "/daily/:path*",
    "/quiz/:path*",
    "/projects/:path*",
    "/resources/:path*",
    "/leaderboard/:path*",
  ],
};
