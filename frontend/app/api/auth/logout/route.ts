import { NextResponse } from "next/server";

import {
  appendSetCookies,
  createAuthServiceUnavailableResponse,
  executeAuthUpstream,
  getCookieHeader,
  getErrorMessage,
  isAuthFailureStatus,
} from "@/lib/auth/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const cookieHeader = getCookieHeader(request);

  try {
    const { upstream, payload } = await executeAuthUpstream("/auth/logout", {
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
          error: getErrorMessage(payload, "Unable to log out."),
          code: "AUTH_REQUIRED",
        },
        { status: 401 },
      );
    }

    return appendSetCookies(
      upstream.headers,
      NextResponse.json(payload ?? { success: true }, {
        status: upstream.status,
      }),
    );
  } catch {
    return createAuthServiceUnavailableResponse();
  }
}
