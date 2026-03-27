import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { proxy } from "@/proxy";

function createRequest(path: string, cookieHeader?: string) {
  return new NextRequest(`http://localhost${path}`, {
    headers: cookieHeader
      ? {
          cookie: cookieHeader,
        }
      : undefined,
  });
}

describe("proxy", () => {
  it("redirects guests to sign in for protected routes", () => {
    const response = proxy(createRequest("/dashboard"));

    expect(response.headers.get("location")).toBe(
      "http://localhost/signin?redirectTo=%2Fdashboard",
    );
  });

  it("allows protected routes through when an access cookie is present", () => {
    const response = proxy(
      createRequest("/dashboard", "access_token=access-token"),
    );

    expect(response.headers.get("location")).toBeNull();
    expect(response.status).toBe(200);
  });

  it("routes refresh-only protected entry through auth bootstrap", () => {
    const response = proxy(
      createRequest(
        "/dashboard?tab=analytics",
        "refresh_token=refresh-token",
      ),
    );

    expect(response.headers.get("location")).toBe(
      "http://localhost/api/auth/bootstrap?redirectTo=%2Fdashboard%3Ftab%3Danalytics",
    );
  });
});
