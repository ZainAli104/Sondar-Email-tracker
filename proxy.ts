/*
 * Session refresh + route guard.
 *
 * Named `proxy.ts`, not `middleware.ts` — Next.js 16 renamed the convention
 * (see node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md).
 *
 * Two jobs:
 *   1. Refresh the Supabase auth token on every matched request and write the
 *      rotated cookies onto the response. Server Components can't set cookies,
 *      so without this the session would silently expire.
 *   2. Redirect unauthenticated visitors away from /dashboard and /compose,
 *      and bounce already-signed-in users off /login and /signup.
 *
 * Uses getClaims() (verifies the JWT signature) rather than getSession().
 */

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = ["/dashboard", "/compose"];
const AUTH_ROUTES = ["/login", "/signup"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Without keys configured the app runs in mock mode — don't lock anyone out.
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Refreshes the token and revalidates it. Must run before the redirects below.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  const { pathname } = request.nextUrl;

  // Route handlers authenticate themselves and must answer with a status code,
  // not an HTML redirect — an API client can't follow a 302 to /login. They
  // still get the refreshed session cookies from `response`.
  if (pathname.startsWith("/api/")) return response;

  if (!signedIn && PROTECTED.some((p) => pathname.startsWith(p))) {
    const to = request.nextUrl.clone();
    to.pathname = "/login";
    // Preserve the destination so login can send them back after auth.
    to.searchParams.set("next", pathname);
    // Tells the login page *why* the visitor landed there, so it can explain
    // the bounce instead of silently swapping the page out from under them.
    to.searchParams.set("reason", "auth");
    return NextResponse.redirect(to);
  }

  if (signedIn && AUTH_ROUTES.some((p) => pathname.startsWith(p))) {
    const to = request.nextUrl.clone();
    to.pathname = "/dashboard";
    to.search = "";
    return NextResponse.redirect(to);
  }

  return response;
}

export const config = {
  /*
   * Skip static assets, and skip the tracking endpoints (/o, /c) — those are
   * hit by mail clients with no session and must never redirect.
   *
   * `api/` is deliberately NOT excluded wholesale: doing so meant every route
   * handler under /api ran without the session refresh above, so any handler
   * relying on session cookies saw none. Route handlers still enforce their own
   * auth (they return 401 rather than a redirect, which is correct for an API),
   * but they now run with a refreshed session available.
   */
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|o/|c/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
