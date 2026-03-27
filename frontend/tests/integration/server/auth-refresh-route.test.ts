import { afterEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/auth/refresh/route";
import {
  authError,
  authSuccess,
} from "@/tests/fixtures/auth";
import {
  cookieHeader,
} from "@/tests/helpers/cookies";
import {
  getSetCookies,
  jsonResponse,
} from "@/tests/helpers/http";

describe("POST /api/auth/refresh", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("forwards refreshed auth payloads and set-cookie headers", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authSuccess(), 200, [
        ["set-cookie", "access_token=new-access-token; Path=/; HttpOnly"],
      ]),
    );

    const response = await POST(
      new Request("http://localhost/api/auth/refresh", {
        method: "POST",
        headers: {
          cookie: cookieHeader({
            refresh_token: "refresh-token",
          }),
        },
      }),
    );

    await expect(response.json()).resolves.toEqual(authSuccess());
    expect(getSetCookies(response)).toContain(
      "access_token=new-access-token; Path=/; HttpOnly",
    );
    expect(String(fetchSpy.mock.calls[0]?.[0])).toBe(
      "http://127.0.0.1:4000/auth/refresh",
    );
    expect(fetchSpy.mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({
        method: "POST",
        cache: "no-store",
        headers: expect.objectContaining({
          accept: "application/json",
          cookie: "refresh_token=refresh-token",
        }),
      }),
    );
  });

  it("normalizes auth failures to 401 with AUTH_REQUIRED", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authError("Refresh failed"), 403),
    );

    const response = await POST(
      new Request("http://localhost/api/auth/refresh", {
        method: "POST",
      }),
    );

    await expect(response.json()).resolves.toEqual({
      error: "Refresh failed",
      code: "AUTH_REQUIRED",
    });
    expect(response.status).toBe(401);
  });

  it("treats non-auth upstream failures as service unavailability", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authError("Server exploded"), 500),
    );

    const response = await POST(
      new Request("http://localhost/api/auth/refresh", {
        method: "POST",
      }),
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

    const response = await POST(
      new Request("http://localhost/api/auth/refresh", {
        method: "POST",
      }),
    );

    await expect(response.json()).resolves.toEqual({
      error: "The auth service returned an unexpected refresh response.",
    });
    expect(response.status).toBe(502);
  });
});
