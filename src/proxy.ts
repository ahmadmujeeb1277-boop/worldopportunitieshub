import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // TEMPORARY: diagnosing why the www->apex redirect below doesn't fire on
  // Hostinger. Remove this block once that's understood.
  if (pathname === "/__host-debug") {
    return NextResponse.json({
      host: request.headers.get("host"),
      xForwardedHost: request.headers.get("x-forwarded-host"),
      xForwardedProto: request.headers.get("x-forwarded-proto"),
      nextUrlHostname: request.nextUrl.hostname,
    });
  }

  // www and non-www both serve the site directly (same Hostinger CNAME target),
  // so Google was indexing both hostnames. Force www -> apex with a permanent redirect.
  if (request.nextUrl.hostname === "www.worldopportunitieshub.com") {
    const url = request.nextUrl.clone();
    url.hostname = "worldopportunitieshub.com";
    return NextResponse.redirect(url, 301);
  }

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
