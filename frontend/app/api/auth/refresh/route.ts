import { NextResponse } from "next/server";

import {
  appendSetCookies,
  createAuthServiceUnavailableResponse,
  executeAuthUpstream,
  getAuthSuccess,
  getCookieHeader,
  getErrorMessage,
  isAuthFailureStatus,
} from "@/lib/auth/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const cookieHeader = getCookieHeader(request);

  try {
    const { upstream, payload } = await executeAuthUpstream("/auth/refresh", {
      method: "POST",
      headers: {
        cookie: cookieHeader ?? "",
      },
    });

    if (!upstream.ok) {
      if (!isAuthFailureStatus(upstream.status)) {
        return createAuthServiceUnavailableResponse();
      }

      return NextResponse.json(
        {
          error: getErrorMessage(payload, "Unable to refresh your session."),
          code: "AUTH_REQUIRED",
        },
        { status: 401 },
      );
    }

    const authSuccess = getAuthSuccess(payload);

    if (!authSuccess) {
      return NextResponse.json(
        {
          error: "The auth service returned an unexpected refresh response.",
        },
        { status: 502 },
      );
    }

    return appendSetCookies(
      upstream.headers,
      NextResponse.json(
        {
          user: authSuccess.user,
        },
        {
          status: upstream.status,
        },
      ),
    );
  } catch {
    return createAuthServiceUnavailableResponse();
  }
}
