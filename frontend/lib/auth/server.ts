import { NextResponse } from "next/server";

import {
  authErrorResponseSchema,
  authSuccessResponseSchema,
  type AuthErrorCode,
  type AuthSuccessResponse,
  type AuthUser,
} from "@/lib/auth/schema";
import { env } from "@/lib/config/env";

// Server auth helpers used by auth pages, protected layouts, the proxy gate,
// and the BFF route handlers.

export const DEFAULT_AUTH_REDIRECT = "/dashboard";
export const SIGNIN_PATH = "/signin";
export const AUTH_BOOTSTRAP_PATH = "/api/auth/bootstrap";

const AUTH_SERVICE_UNAVAILABLE_MESSAGE =
  "The auth service is unavailable right now. Please try again shortly.";

const AUTH_ACCESS_COOKIE_HINT_NAMES = env.AUTH_ACCESS_COOKIE_HINT_NAMES;
const AUTH_REFRESH_COOKIE_HINT_NAMES = env.AUTH_REFRESH_COOKIE_HINT_NAMES;
const AUTH_COOKIE_HINT_NAMES = Array.from(
  new Set([
    ...AUTH_ACCESS_COOKIE_HINT_NAMES,
    ...AUTH_REFRESH_COOKIE_HINT_NAMES,
  ]),
);

type CookieEntry = {
  name: string;
  value: string;
};

type AuthUpstreamResult = {
  upstream: Response;
  payload: unknown;
};

export type AuthCookieHintState = {
  hasAccess: boolean;
  hasRefresh: boolean;
  hasAny: boolean;
};

export type AuthEntryAction =
  | {
      type: "allow";
    }
  | {
      type: "target";
      location: string;
    }
  | {
      type: "bootstrap";
      location: string;
    };

export function getSafeRedirectTarget(
  value: string | null | undefined,
  fallback = DEFAULT_AUTH_REDIRECT,
) {
  if (!value?.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  return value;
}

export function buildSigninHref(redirectTo = DEFAULT_AUTH_REDIRECT) {
  const params = new URLSearchParams({
    redirectTo: getSafeRedirectTarget(redirectTo),
  });

  return `${SIGNIN_PATH}?${params.toString()}`;
}

export function buildAuthBootstrapHref(redirectTo = DEFAULT_AUTH_REDIRECT) {
  const params = new URLSearchParams({
    redirectTo: getSafeRedirectTarget(redirectTo),
  });

  return `${AUTH_BOOTSTRAP_PATH}?${params.toString()}`;
}

export function serializeCookies(cookies: CookieEntry[]) {
  return cookies
    .map(({ name, value }) => `${name}=${encodeURIComponent(value)}`)
    .join("; ");
}

function parseCookieHeader(cookieHeader: string | undefined) {
  if (!cookieHeader?.trim()) {
    return [];
  }

  return cookieHeader
    .split(";")
    .map((segment) => segment.trim())
    .filter(Boolean)
    .map((segment) => {
      const separatorIndex = segment.indexOf("=");

      if (separatorIndex === -1) {
        return {
          name: segment,
          value: "",
        };
      }

      return {
        name: segment.slice(0, separatorIndex).trim(),
        value: segment.slice(separatorIndex + 1).trim(),
      };
    });
}

export function getAuthCookieHintState(
  cookies: CookieEntry[],
): AuthCookieHintState {
  const cookieNames = new Set(cookies.map(({ name }) => name));
  const hasAccess = AUTH_ACCESS_COOKIE_HINT_NAMES.some((name) =>
    cookieNames.has(name),
  );
  const hasRefresh = AUTH_REFRESH_COOKIE_HINT_NAMES.some((name) =>
    cookieNames.has(name),
  );

  return {
    hasAccess,
    hasRefresh,
    hasAny: hasAccess || hasRefresh,
  };
}

function getAuthCookieHintStateFromHeader(cookieHeader: string | undefined) {
  return getAuthCookieHintState(parseCookieHeader(cookieHeader));
}

function hasAuthCookieHintFromHeader(cookieHeader: string | undefined) {
  return parseCookieHeader(cookieHeader).some(({ name }) =>
    AUTH_COOKIE_HINT_NAMES.includes(name),
  );
}

export function getSessionAuthErrorCode(
  cookieHeader: string | undefined,
): Extract<AuthErrorCode, "AUTH_REQUIRED" | "AUTH_EXPIRED"> {
  return hasAuthCookieHintFromHeader(cookieHeader)
    ? "AUTH_EXPIRED"
    : "AUTH_REQUIRED";
}

export function getDisplayName(email: string) {
  const [localPart] = email.split("@");

  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

function getAuthServiceUrl(path: string) {
  return new URL(path, env.AUTH_SERVICE_URL);
}

export async function readJsonResponse(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return null;
  }

  return response.json().catch(() => null);
}

export function getErrorMessage(
  payload: unknown,
  fallback: string,
): string {
  const parsed = authErrorResponseSchema.safeParse(payload);

  if (parsed.success) {
    return parsed.data.error;
  }

  return fallback;
}

export function getAuthSuccess(payload: unknown): AuthSuccessResponse | null {
  const parsed = authSuccessResponseSchema.safeParse(payload);

  if (!parsed.success) {
    return null;
  }

  return parsed.data;
}

async function fetchAuthService(
  path: string,
  init: RequestInit = {},
) {
  return fetch(getAuthServiceUrl(path), {
    ...init,
    headers: {
      accept: "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
}

export async function executeAuthUpstream(
  path: string,
  init: RequestInit = {},
): Promise<AuthUpstreamResult> {
  const upstream = await fetchAuthService(path, init);
  const payload = await readJsonResponse(upstream);

  return {
    upstream,
    payload,
  };
}

export function createAuthServiceUnavailableResponse() {
  return NextResponse.json(
    {
      error: AUTH_SERVICE_UNAVAILABLE_MESSAGE,
    },
    { status: 502 },
  );
}

export function appendSetCookies(
  upstreamHeaders: Headers,
  response: NextResponse,
) {
  if (typeof upstreamHeaders.getSetCookie === "function") {
    for (const cookie of upstreamHeaders.getSetCookie()) {
      response.headers.append("set-cookie", cookie);
    }

    return response;
  }

  const setCookie = upstreamHeaders.get("set-cookie");

  if (setCookie) {
    response.headers.set("set-cookie", setCookie);
  }

  return response;
}

export function getCookieHeader(request: Request) {
  return request.headers.get("cookie") ?? undefined;
}

export function isAuthFailureStatus(status: number) {
  return status === 400 || status === 401 || status === 403;
}

export async function getCurrentUserFromCookieHeader(
  cookieHeader: string | undefined,
): Promise<AuthUser | null> {
  if (!cookieHeader?.trim()) {
    return null;
  }

  const response = await fetchAuthService("/auth/me", {
    headers: {
      cookie: cookieHeader,
    },
  }).catch(() => null);

  if (!response?.ok) {
    return null;
  }

  const payload = await readJsonResponse(response);

  return getAuthSuccess(payload)?.user ?? null;
}

export async function resolveAuthEntryAction(
  cookieHeader: string | undefined,
  target: string,
): Promise<AuthEntryAction> {
  const redirectTo = getSafeRedirectTarget(target);
  const authCookieHints = getAuthCookieHintStateFromHeader(cookieHeader);
  const canTryMe = authCookieHints.hasAccess;
  const canTryRefresh = authCookieHints.hasRefresh;

  if (!canTryMe && !canTryRefresh) {
    return {
      type: "allow",
    };
  }

  // Refresh-only cookies can never satisfy /auth/me, so skip that roundtrip
  // and send the browser through the bootstrap refresh path immediately.
  if (!canTryMe && canTryRefresh) {
    return {
      type: "bootstrap",
      location: buildAuthBootstrapHref(redirectTo),
    };
  }

  const user = await getCurrentUserFromCookieHeader(cookieHeader);

  if (user) {
    return {
      type: "target",
      location: redirectTo,
    };
  }

  // A failed /auth/me check can still recover if a refresh cookie hint exists,
  // so fall back to bootstrap instead of rendering the auth page immediately.
  if (canTryRefresh) {
    return {
      type: "bootstrap",
      location: buildAuthBootstrapHref(redirectTo),
    };
  }

  return {
    type: "allow",
  };
}

export function clearAuthCookieHints(response: NextResponse) {
  for (const name of AUTH_COOKIE_HINT_NAMES) {
    response.cookies.set(name, "", {
      expires: new Date(0),
      maxAge: 0,
      path: "/",
      sameSite: "strict",
    });
  }

  return response;
}
