import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  buildAuthBootstrapHref,
  buildSigninHref,
  getAuthCookieHintState,
} from "@/lib/auth/server";
const PROTECTED_ROUTE_PREFIXES = ["/dashboard"];

function isProtectedRoute(pathname: string) {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function buildSigninUrl(request: NextRequest) {
  return new URL(
    buildSigninHref(`${request.nextUrl.pathname}${request.nextUrl.search}`),
    request.url,
  );
}

function buildBootstrapUrl(request: NextRequest) {
  return new URL(
    buildAuthBootstrapHref(
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    ),
    request.url,
  );
}

export function proxy(request: NextRequest) {
  const authCookieHints = getAuthCookieHintState(request.cookies.getAll());
  const { pathname } = request.nextUrl;

  if (isProtectedRoute(pathname)) {
    if (!authCookieHints.hasAny) {
      return NextResponse.redirect(buildSigninUrl(request));
    }

    // Refresh-only cookies are enough to attempt recovery, but not enough to
    // render a protected route, so send the browser through bootstrap first.
    if (!authCookieHints.hasAccess && authCookieHints.hasRefresh) {
      return NextResponse.redirect(buildBootstrapUrl(request));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
