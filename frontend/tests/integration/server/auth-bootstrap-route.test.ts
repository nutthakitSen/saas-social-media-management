import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/auth/bootstrap/route";
import {
  authError,
  authSuccess,
} from "@/tests/fixtures/auth";
import { getSetCookies, jsonResponse } from "@/tests/helpers/http";

describe("GET /api/auth/bootstrap", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("redirects guests to sign in when there is no refresh cookie", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");
    const response = await GET(
      new Request("http://localhost/api/auth/bootstrap?redirectTo=/dashboard"),
    );

    expect(response.headers.get("location")).toBe(
      "http://localhost/signin?redirectTo=%2Fdashboard",
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("redirects straight to the target when the session is already valid", async () => {
    const fetchSpy = vi
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(jsonResponse(authSuccess(), 200));

    const response = await GET(
      new Request("http://localhost/api/auth/bootstrap?redirectTo=/dashboard", {
        headers: {
          cookie: "access_token=access-token",
        },
      }),
    );

    expect(response.headers.get("location")).toBe("http://localhost/dashboard");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("refreshes once for refresh-only entry without a /auth/me roundtrip", async () => {
    const fetchSpy = vi
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        jsonResponse(authSuccess(), 200, [
          ["set-cookie", "access_token=new-access-token; Path=/; HttpOnly"],
          ["set-cookie", "refresh_token=new-refresh-token; Path=/; HttpOnly"],
        ]),
      );

    const response = await GET(
      new Request("http://localhost/api/auth/bootstrap?redirectTo=/dashboard", {
        headers: {
          cookie: "refresh_token=refresh-token",
        },
      }),
    );

    expect(response.headers.get("location")).toBe("http://localhost/dashboard");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(String(fetchSpy.mock.calls[0]?.[0])).toBe(
      "http://127.0.0.1:4000/auth/refresh",
    );
    expect(getSetCookies(response).join(" ")).toContain(
      "access_token=new-access-token",
    );
  });

  it("clears stale auth cookies and redirects to sign in when refresh fails", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authError("Refresh failed"), 401),
    );

    const response = await GET(
      new Request("http://localhost/api/auth/bootstrap?redirectTo=/dashboard", {
        headers: {
          cookie: "refresh_token=refresh-token",
        },
      }),
    );

    expect(response.headers.get("location")).toBe(
      "http://localhost/signin?redirectTo=%2Fdashboard",
    );

    const setCookies = getSetCookies(response).join(" ");

    expect(setCookies).toContain("access_token=");
    expect(setCookies).toContain("refresh_token=");
  });
});
