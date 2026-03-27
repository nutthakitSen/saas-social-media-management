import { NextResponse } from "next/server";

import {
  appendSetCookies,
  createAuthServiceUnavailableResponse,
  executeAuthUpstream,
  getAuthSuccess,
  getErrorMessage,
} from "@/lib/auth/server";
import { signupSchema } from "@/lib/auth/schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your sign-up details.",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const { upstream, payload } = await executeAuthUpstream("/auth/register", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        email: parsed.data.email,
        password: parsed.data.password,
      }),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        {
          error: getErrorMessage(payload, "Unable to create your account."),
        },
        { status: upstream.status },
      );
    }

    const authSuccess = getAuthSuccess(payload);

    if (!authSuccess) {
      return NextResponse.json(
        {
          error: "The auth service returned an unexpected sign-up response.",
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
