"use client";

import type {
  AuthErrorCode,
  AuthErrorResponse,
} from "@/lib/auth/schema";

// Client auth helper for retrying safe requests after AUTH_EXPIRED and
// redirecting the browser back to sign-in when the session is gone.

type ApiFetchOptions = {
  retryAuth?: boolean;
  redirectTo?: string;
};

const SAFE_RETRY_METHODS = new Set(["GET", "HEAD"]);

// Share one in-flight refresh request so concurrent expired GETs do not stampede
// the auth service or race each other into multiple redirects.
let refreshPromise: Promise<boolean> | null = null;
let redirectScheduled = false;
let redirectHandler = (url: string) => {
  window.location.assign(url);
};

function getRedirectTarget(redirectTo?: string) {
  if (redirectTo?.startsWith("/") && !redirectTo.startsWith("//")) {
    return redirectTo;
  }

  if (typeof window === "undefined") {
    return "/";
  }

  return `${window.location.pathname}${window.location.search}`;
}

function buildSigninUrl(redirectTo?: string) {
  const params = new URLSearchParams({
    redirectTo: getRedirectTarget(redirectTo),
  });

  return `/signin?${params.toString()}`;
}

function shouldRetryAuth(method: string | undefined, override?: boolean) {
  if (typeof override === "boolean") {
    return override;
  }

  return SAFE_RETRY_METHODS.has((method ?? "GET").toUpperCase());
}

async function readAuthErrorResponse(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return null;
  }

  const payload = (await response.json().catch(() => null)) as
    | Partial<AuthErrorResponse>
    | null;

  if (!payload || typeof payload.error !== "string") {
    return null;
  }

  const code =
    payload.code === "AUTH_REQUIRED" ||
    payload.code === "AUTH_EXPIRED" ||
    payload.code === "FORBIDDEN"
      ? payload.code
      : undefined;

  return {
    error: payload.error,
    code,
  } satisfies { error: string; code?: AuthErrorCode };
}

function redirectToSignin(redirectTo?: string) {
  if (typeof window === "undefined" || redirectScheduled) {
    return;
  }

  redirectScheduled = true;
  redirectHandler(buildSigninUrl(redirectTo));
}

async function refreshSession(redirectTo?: string) {
  if (!refreshPromise) {
    refreshPromise = fetch("/api/auth/refresh", {
      credentials: "same-origin",
      method: "POST",
    })
      .then(async (response) => {
        if (response.ok) {
          return true;
        }

        const authError = await readAuthErrorResponse(response.clone());

        if (authError?.code === "AUTH_REQUIRED") {
          redirectToSignin(redirectTo);
        }

        return false;
      })
      .catch(() => {
        redirectToSignin(redirectTo);
        return false;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export async function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
  options: ApiFetchOptions = {},
) {
  const requestInit: RequestInit = {
    credentials: "same-origin",
    ...init,
  };
  const response = await fetch(input, requestInit);

  if (response.status !== 401) {
    return response;
  }

  const authError = await readAuthErrorResponse(response.clone());

  if (!authError?.code) {
    return response;
  }

  if (authError.code === "AUTH_REQUIRED") {
    redirectToSignin(options.redirectTo);
    return response;
  }

  if (
    authError.code !== "AUTH_EXPIRED" ||
    !shouldRetryAuth(init.method, options.retryAuth)
  ) {
    return response;
  }

  const refreshed = await refreshSession(options.redirectTo);

  if (!refreshed) {
    return response;
  }

  const retryResponse = await fetch(input, requestInit);

  if (retryResponse.status !== 401) {
    return retryResponse;
  }

  const retryError = await readAuthErrorResponse(retryResponse.clone());

  if (retryError?.code === "AUTH_REQUIRED") {
    redirectToSignin(options.redirectTo);
  }

  return retryResponse;
}

export function resetApiFetchState() {
  refreshPromise = null;
  redirectScheduled = false;
}

export function setApiFetchRedirectHandler(
  nextRedirectHandler: ((url: string) => void) | null,
) {
  redirectHandler =
    nextRedirectHandler ??
    ((url: string) => {
      window.location.assign(url);
    });
}
