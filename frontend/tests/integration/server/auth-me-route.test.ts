import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/auth/me/route";
import {
  authError,
  authSuccess,
} from "@/tests/fixtures/auth";
import {
  cookieHeader,
} from "@/tests/helpers/cookies";
import { jsonResponse } from "@/tests/helpers/http";

describe("GET /api/auth/me", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns the authenticated user when the upstream session is valid", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authSuccess(), 200),
    );

    const response = await GET(
      new Request("http://localhost/api/auth/me", {
        headers: {
          cookie: cookieHeader({
            access_token: "access-token",
          }),
        },
      }),
    );

    await expect(response.json()).resolves.toEqual(authSuccess());
    expect(String(fetchSpy.mock.calls[0]?.[0])).toBe(
      "http://127.0.0.1:4000/auth/me",
    );
  });

  it("returns AUTH_REQUIRED when the session is missing", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authError("Unauthorized"), 401),
    );

    const response = await GET(
      new Request("http://localhost/api/auth/me"),
    );

    await expect(response.json()).resolves.toEqual({
      error: "Unauthorized",
      code: "AUTH_REQUIRED",
    });
    expect(response.status).toBe(401);
  });

  it("returns AUTH_EXPIRED when stale auth cookies are present", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authError("Unauthorized"), 401),
    );

    const response = await GET(
      new Request("http://localhost/api/auth/me", {
        headers: {
          cookie: cookieHeader({
            access_token: "stale-access",
          }),
        },
      }),
    );

    await expect(response.json()).resolves.toEqual({
      error: "Unauthorized",
      code: "AUTH_EXPIRED",
    });
    expect(response.status).toBe(401);
  });

  it("treats non-auth upstream failures as service unavailability", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authError("Server exploded"), 500),
    );

    const response = await GET(
      new Request("http://localhost/api/auth/me"),
    );

    await expect(response.json()).resolves.toEqual({
      error: "The auth service is unavailable right now. Please try again shortly.",
    });
    expect(response.status).toBe(502);
  });

  it("returns 502 when the upstream success payload is malformed", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(
        {
          ok: true,
        },
        200,
      ),
    );

    const response = await GET(
      new Request("http://localhost/api/auth/me"),
    );

    await expect(response.json()).resolves.toEqual({
      error: "The auth service returned an unexpected session response.",
    });
    expect(response.status).toBe(502);
  });
});
