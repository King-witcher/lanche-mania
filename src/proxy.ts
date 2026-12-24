import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic gate only: it checks that a session cookie exists, never that it
 * is valid (that needs the database). requireUser() does the real check.
 *
 * Constants are duplicated from the identity module on purpose: the proxy
 * bundle must not pull in its server code (db pool, React components).
 */
const SESSION_COOKIE = "lm_session"; // identity/ui/session-cookie.ts
const SESSION_LIFETIME_SECONDS = 30 * 24 * 60 * 60; // identity/domain/session-lifetime.ts
/** A visit needs an account, but its address is what players copy: whoever has none sees the public page of that café. */
const VISIT = "/play/visit/"; // play/ui/visit-href.ts
const SHOWCASE = "/cafe/"; // play/ui/share/showcase-href.ts

export function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const { pathname } = request.nextUrl;
  const isPageLoad = request.method === "GET" || request.method === "HEAD";

  if (pathname === "/" && isPageLoad) {
    return NextResponse.redirect(new URL(token ? "/play" : "/login", request.url));
  }
  if (!token) {
    // Server actions (POST) verify the session themselves.
    if (!isPageLoad) return NextResponse.next();
    const publicPath = pathname.startsWith(VISIT) ? pathname.replace(VISIT, SHOWCASE) : "/login";
    return NextResponse.redirect(new URL(publicPath, request.url));
  }

  // The database slides the session expiry; keep the browser cookie alive too.
  const response = NextResponse.next();
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.COOKIE_SECURE === "true",
    maxAge: SESSION_LIFETIME_SECONDS,
  });
  return response;
}

export const config = {
  matcher: ["/", "/play/:path*"],
};
