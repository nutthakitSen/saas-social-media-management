import { afterEach, describe, expect, it, vi } from "vitest";

import { resolveAuthEntryAction } from "@/lib/auth/server";
import { cookieHeader } from "@/tests/helpers/cookies";

describe("resolveAuthEntryAction", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("routes refresh-only sessions through bootstrap without calling /auth/me", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");

    await expect(
      resolveAuthEntryAction(
        cookieHeader({
          refresh_token: "refresh-token",
        }),
        "/dashboard",
      ),
    ).resolves.toEqual({
      type: "bootstrap",
      location: "/api/auth/bootstrap?redirectTo=%2Fdashboard",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
