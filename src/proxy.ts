import {
  TOKEN_COOKIE,
  getServerToken,
  isPlausibleToken,
  isSecureRequest,
  tokenCookieOptions,
} from "@/utils/token";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Gate: without a visitor token or server-managed token, pages redirect to /setup (remembering
 * where the visitor was headed). This is a convenience redirect; the real check happens in
 * /api/tmdb, which refuses requests without a usable token.
 *
 * Once a token is saved it is kept for good: each visit renews the cookie (sliding expiry), so
 * it only lapses if the app goes unused for over a year, and nothing in the app deletes it
 * except the visitor choosing "Remove saved token".
 */
export function proxy(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const responseHeaders = {
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  };

  if (token || getServerToken()) {
    const response = NextResponse.next();
    if (token && isPlausibleToken(token)) {
      response.cookies.set(
        TOKEN_COOKIE,
        token,
        tokenCookieOptions(
          isSecureRequest(request.nextUrl.protocol, request.headers.get("x-forwarded-proto")),
        ),
      );
    }
    Object.entries(responseHeaders).forEach(([key, value]) => response.headers.set(key, value));
    return response;
  }

  const url = request.nextUrl.clone();
  const target = request.nextUrl.pathname + request.nextUrl.search;
  url.pathname = "/setup";
  url.search = "";
  if (target !== "/") url.searchParams.set("next", target);
  const redirect = NextResponse.redirect(url);
  Object.entries(responseHeaders).forEach(([key, value]) => redirect.headers.set(key, value));
  return redirect;
}

export const config = {
  // Everything except the setup page, API routes and static files the browser needs up front.
  matcher: [
    "/((?!api|setup|_next/static|_next/image|favicon.ico|manifest.json|sw.js|icons/|google062dc2597e1d46ee.html).*)",
  ],
};
