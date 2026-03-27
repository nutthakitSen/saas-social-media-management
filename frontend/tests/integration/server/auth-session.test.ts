import { afterEach, describe, expect, it, vi } from "vitest";

import { resolveAuthEntryAction } from "@/lib/auth/server";
import {
  authError,
  authSuccess,
} from "@/tests/fixtures/auth";
import {
  cookieHeader,
} from "@/tests/helpers/cookies";
import { jsonResponse } from "@/tests/helpers/http";

describe("resolveAuthEntryAction", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("allows auth entry pages through when there are no auth cookies", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");

    await expect(
      resolveAuthEntryAction(undefined, "/dashboard"),
    ).resolves.toEqual({
      type: "allow",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("redirects straight to the target when the user is already authenticated", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authSuccess(), 200),
    );

    await expect(
      resolveAuthEntryAction(
        cookieHeader({
          access_token: "access-token",
        }),
        "/dashboard",
      ),
    ).resolves.toEqual({
      type: "target",
      location: "/dashboard",
    });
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

  it("allows auth entry pages through for stale access-only cookies without refresh support", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authError(), 401),
    );

    await expect(
      resolveAuthEntryAction(
        cookieHeader({
          access_token: "stale-access",
        }),
        "/dashboard",
      ),
    ).resolves.toEqual({
      type: "allow",
    });
  });

  it("redirects access-and-refresh cookie misses through bootstrap", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authError(), 401),
    );

    await expect(
      resolveAuthEntryAction(
        cookieHeader({
          access_token: "stale-access",
          refresh_token: "refresh-token",
        }),
        "/dashboard?tab=analytics",
      ),
    ).resolves.toEqual({
      type: "bootstrap",
      location: "/api/auth/bootstrap?redirectTo=%2Fdashboard%3Ftab%3Danalytics",
    });
  });
});
