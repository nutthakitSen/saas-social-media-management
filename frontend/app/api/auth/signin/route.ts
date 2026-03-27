import { NextResponse } from "next/server";

import {
  appendSetCookies,
  createAuthServiceUnavailableResponse,
  executeAuthUpstream,
  getAuthSuccess,
  getErrorMessage,
} from "@/lib/auth/server";
import { signinSchema } from "@/lib/auth/schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = signinSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your email and password.",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const { upstream, payload } = await executeAuthUpstream("/auth/login", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify(parsed.data),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        {
          error: getErrorMessage(payload, "Unable to sign in."),
        },
        { status: upstream.status },
      );
    }

    const authSuccess = getAuthSuccess(payload);

    if (!authSuccess) {
      return NextResponse.json(
        {
          error: "The auth service returned an unexpected sign-in response.",
        },
        { status: 502 },
      );
    }

    return appendSetCookies(
      upstream.headers,
      NextResponse.json(authSuccess, {
        status: upstream.status,
      }),
    );
  } catch {
    return createAuthServiceUnavailableResponse();
  }
}
