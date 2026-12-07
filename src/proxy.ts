import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // www and non-www both serve the site directly (same Hostinger CNAME target),
  // so Google was indexing both hostnames. Force www -> apex with a permanent
  // redirect. request.nextUrl.hostname is unusable here: on Hostinger's managed
  // Node hosting it's always "0.0.0.0" (the container's bind address), never
  // the actual requested host — confirmed via a temporary debug endpoint, which
  // is why two earlier attempts at this redirect silently never fired. The real
  // host arrives correctly in the "host" request header instead.
  if (request.headers.get("host") === "www.worldopportunitieshub.com") {
    // Building this from request.nextUrl.clone() instead would carry over
    // the internal container port (nextUrl resolves to 0.0.0.0:3000 here,
    // not the public URL), producing a redirect to a port the outside world
    // can't reach. Build the destination from scratch instead.
    return NextResponse.redirect(
      `https://worldopportunitieshub.com${pathname}${request.nextUrl.search}`,
      301,
    );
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
