import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  apiFetch,
  resetApiFetchState,
  setApiFetchRedirectHandler,
} from "@/lib/auth/client";
import {
  authError,
  authSuccess,
} from "@/tests/fixtures/auth";
import { jsonResponse } from "@/tests/helpers/http";

describe("apiFetch", () => {
  beforeEach(() => {
    resetApiFetchState();
    setApiFetchRedirectHandler(null);
    window.history.replaceState({}, "", "/dashboard");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("refreshes once and retries an expired GET request", async () => {
    const fetchSpy = vi
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        jsonResponse(authError("Expired", "AUTH_EXPIRED"), 401),
      )
      .mockResolvedValueOnce(jsonResponse(authSuccess(), 200))
      .mockResolvedValueOnce(
        jsonResponse(
          {
            ok: true,
          },
          200,
        ),
      );

    const response = await apiFetch("/api/protected");

    expect(response.ok).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(fetchSpy).toHaveBeenNthCalledWith(
      2,
      "/api/auth/refresh",
      expect.objectContaining({
        credentials: "same-origin",
        method: "POST",
      }),
    );
  });

  it("does not refresh on a validation 400", async () => {
    const fetchSpy = vi
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(jsonResponse(authError("Bad request"), 400));

    const response = await apiFetch("/api/protected");

    expect(response.status).toBe(400);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("shares a single refresh request across concurrent expired requests", async () => {
    const fetchSpy = vi
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        jsonResponse(authError("Expired", "AUTH_EXPIRED"), 401),
      )
      .mockResolvedValueOnce(
        jsonResponse(authError("Expired", "AUTH_EXPIRED"), 401),
      )
      .mockResolvedValueOnce(jsonResponse(authSuccess(), 200))
      .mockResolvedValueOnce(
        jsonResponse(
          {
            ok: "first",
          },
          200,
        ),
      )
      .mockResolvedValueOnce(
        jsonResponse(
          {
            ok: "second",
          },
          200,
        ),
      );

    const [first, second] = await Promise.all([
      apiFetch("/api/one"),
      apiFetch("/api/two"),
    ]);

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(5);
    expect(
      fetchSpy.mock.calls.filter(([input]) => input === "/api/auth/refresh"),
    ).toHaveLength(1);
  });

  it("does not retry unsafe mutations by default", async () => {
    const fetchSpy = vi
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        jsonResponse(authError("Expired", "AUTH_EXPIRED"), 401),
      );

    const response = await apiFetch("/api/protected", {
      method: "POST",
    });

    expect(response.status).toBe(401);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("redirects to sign in immediately when auth is required", async () => {
    const assignSpy = vi.fn();
    setApiFetchRedirectHandler(assignSpy);

    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authError("Unauthorized", "AUTH_REQUIRED"), 401),
    );

    const response = await apiFetch(
      "/api/protected",
      {},
      {
        redirectTo: "/settings",
      },
    );

    expect(response.status).toBe(401);
    expect(assignSpy).toHaveBeenCalledWith("/signin?redirectTo=%2Fsettings");
  });

  it("redirects when refresh fails", async () => {
    const assignSpy = vi.fn();
    setApiFetchRedirectHandler(assignSpy);

    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce(
        jsonResponse(authError("Expired", "AUTH_EXPIRED"), 401),
      )
      .mockResolvedValueOnce(
        jsonResponse(authError("Refresh failed", "AUTH_REQUIRED"), 401),
      );

    const response = await apiFetch("/api/protected");

    expect(response.status).toBe(401);
    expect(assignSpy).toHaveBeenCalledWith("/signin?redirectTo=%2Fdashboard");
  });
});
