import { NextResponse } from "next/server";

import {
  createAuthServiceUnavailableResponse,
  executeAuthUpstream,
  getAuthSuccess,
  getCookieHeader,
  getErrorMessage,
  getSessionAuthErrorCode,
  isAuthFailureStatus,
} from "@/lib/auth/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const cookieHeader = getCookieHeader(request);

  try {
    const { upstream, payload } = await executeAuthUpstream("/auth/me", {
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
          error: getErrorMessage(payload, "Unauthorized"),
          code: getSessionAuthErrorCode(cookieHeader),
        },
        { status: 401 },
      );
    }

    const authSuccess = getAuthSuccess(payload);

    if (!authSuccess) {
      return NextResponse.json(
        {
          error: "The auth service returned an unexpected session response.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        user: authSuccess.user,
      },
      { status: upstream.status },
    );
  } catch {
    return createAuthServiceUnavailableResponse();
  }
}
