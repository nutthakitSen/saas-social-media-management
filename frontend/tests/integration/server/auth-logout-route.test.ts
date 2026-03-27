import { afterEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/auth/logout/route";
import { authError } from "@/tests/fixtures/auth";
import {
  getSetCookies,
  jsonResponse,
  textResponse,
} from "@/tests/helpers/http";

describe("POST /api/auth/logout", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("forwards successful logout payloads and set-cookie headers", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(
        {
          success: true,
        },
        200,
        [["set-cookie", "refresh_token=; Path=/; HttpOnly"]],
      ),
    );

    const response = await POST(
      new Request("http://localhost/api/auth/logout", {
        method: "POST",
        headers: {
          cookie: "refresh_token=refresh-token",
        },
      }),
    );

    await expect(response.json()).resolves.toEqual({
      success: true,
    });
    expect(getSetCookies(response)).toContain(
      "refresh_token=; Path=/; HttpOnly",
    );
  });

  it("returns a fallback success payload when upstream success has no json body", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      textResponse("", 200),
    );

    const response = await POST(
      new Request("http://localhost/api/auth/logout", {
        method: "POST",
      }),
    );

    await expect(response.json()).resolves.toEqual({
      success: true,
    });
    expect(response.status).toBe(200);
  });

  it("normalizes auth failures to 401 with AUTH_REQUIRED", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authError("Logout failed"), 401),
    );

    const response = await POST(
      new Request("http://localhost/api/auth/logout", {
        method: "POST",
      }),
    );

    await expect(response.json()).resolves.toEqual({
      error: "Logout failed",
      code: "AUTH_REQUIRED",
    });
    expect(response.status).toBe(401);
  });

  it("treats non-auth upstream failures as service unavailability", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authError("Server exploded"), 500),
    );

    const response = await POST(
      new Request("http://localhost/api/auth/logout", {
        method: "POST",
      }),
    );

    await expect(response.json()).resolves.toEqual({
      error: "The auth service is unavailable right now. Please try again shortly.",
    });
    expect(response.status).toBe(502);
  });
});
