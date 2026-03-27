import { afterEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/auth/signup/route";
import { authSuccess } from "@/tests/fixtures/auth";
import {
  getSetCookies,
  jsonRequest,
  jsonResponse,
} from "@/tests/helpers/http";

describe("POST /api/auth/signup", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 400 with field errors when validation fails", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");
    const response = await POST(
      jsonRequest("http://localhost/api/auth/signup", {
        email: "team@example.com",
        password: "password123",
        confirmPassword: "mismatch123",
      }),
    );
    const payload = (await response.json()) as {
      error: string;
      errors: Record<string, string[]>;
    };

    expect(response.status).toBe(400);
    expect(payload.error).toBe("Please check your sign-up details.");
    expect(payload.errors.confirmPassword).toContain(
      "Passwords do not match.",
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("forwards successful auth payloads and strips confirmPassword upstream", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authSuccess(), 200, [
        ["set-cookie", "access_token=new-access-token; Path=/; HttpOnly"],
      ]),
    );

    const response = await POST(
      jsonRequest("http://localhost/api/auth/signup", {
        email: "team@example.com",
        password: "password123",
        confirmPassword: "password123",
      }),
    );

    await expect(response.json()).resolves.toEqual(authSuccess());
    expect(getSetCookies(response)).toContain(
      "access_token=new-access-token; Path=/; HttpOnly",
    );
    expect(String(fetchSpy.mock.calls[0]?.[0])).toBe(
      "http://127.0.0.1:4000/auth/register",
    );
    expect(fetchSpy.mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "team@example.com",
          password: "password123",
        }),
        cache: "no-store",
        headers: expect.objectContaining({
          accept: "application/json",
          "content-type": "application/json",
        }),
      }),
    );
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
      jsonRequest("http://localhost/api/auth/signup", {
        email: "team@example.com",
        password: "password123",
        confirmPassword: "password123",
      }),
    );

    await expect(response.json()).resolves.toEqual({
      error: "The auth service returned an unexpected sign-up response.",
    });
    expect(response.status).toBe(502);
  });
});
