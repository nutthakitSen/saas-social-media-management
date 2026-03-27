import { describe, expect, it } from "vitest";

import { getSafeRedirectTarget } from "@/lib/auth/server";

describe("getSafeRedirectTarget", () => {
  it("returns the provided internal path when it is safe", () => {
    expect(
      getSafeRedirectTarget("/dashboard?tab=analytics"),
    ).toBe("/dashboard?tab=analytics");
  });

  it("falls back for external redirect targets", () => {
    expect(
      getSafeRedirectTarget("https://evil.example/redirect"),
    ).toBe("/dashboard");
  });

  it("falls back for protocol-relative redirect targets", () => {
    expect(getSafeRedirectTarget("//evil.example")).toBe("/dashboard");
  });
});
