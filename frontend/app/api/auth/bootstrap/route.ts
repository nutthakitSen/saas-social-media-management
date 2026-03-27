import { NextResponse } from "next/server";

import {
  appendSetCookies,
  buildSigninHref,
  clearAuthCookieHints,
  executeAuthUpstream,
  getAuthSuccess,
  getCookieHeader,
  getSafeRedirectTarget,
  resolveAuthEntryAction,
} from "@/lib/auth/server";

export const runtime = "nodejs";

function buildRedirectResponse(request: Request, path: string) {
  return NextResponse.redirect(new URL(path, request.url));
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const redirectTo = getSafeRedirectTarget(
    requestUrl.searchParams.get("redirectTo"),
  );
  const cookieHeader = getCookieHeader(request);
  const authEntryAction = await resolveAuthEntryAction(cookieHeader, redirectTo);

  if (authEntryAction.type === "target") {
    return buildRedirectResponse(request, redirectTo);
  }

  if (authEntryAction.type === "allow") {
    return buildRedirectResponse(request, buildSigninHref(redirectTo));
  }

  try {
    const { upstream, payload } = await executeAuthUpstream("/auth/refresh", {
      method: "POST",
      headers: {
        cookie: cookieHeader ?? "",
      },
    });

    if (!upstream.ok) {
      const response = buildRedirectResponse(
        request,
        buildSigninHref(redirectTo),
      );

      return clearAuthCookieHints(appendSetCookies(upstream.headers, response));
    }

    const authSuccess = getAuthSuccess(payload);

    if (!authSuccess) {
      return clearAuthCookieHints(
        buildRedirectResponse(request, buildSigninHref(redirectTo)),
      );
    }

    const response = buildRedirectResponse(request, redirectTo);

    return appendSetCookies(upstream.headers, response);
  } catch {
    return clearAuthCookieHints(
      buildRedirectResponse(request, buildSigninHref(redirectTo)),
    );
  }
}
