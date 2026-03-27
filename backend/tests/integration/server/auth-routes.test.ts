import { afterEach, describe, expect, it, mock } from "bun:test";
import request from "supertest";

import "../../helpers/setup-env";

import {
  AuthenticationError,
  ConflictError,
} from "../../../src/lib/errors";
import type { AuthResult } from "../../../src/types/auth.types";
import {
  authCredentials,
  authResult,
  authUser,
  createAccessToken,
} from "../../fixtures/auth";

let realAuthServiceModule:
  | typeof import("../../../src/services/auth.service")
  | undefined;

const state = {
  registerMode: "happy" as "happy" | "duplicate",
  loginMode: "happy" as "happy" | "invalid" | "internal",
  refreshMode: "happy" as "happy" | "invalid" | "expired" | "internal",
  logoutMode: "happy" as "happy" | "internal",
};

const mockAuthServiceModule = async () => {
  realAuthServiceModule ??= await import("../../../src/services/auth.service");

  await mock.module("../../../src/services/auth.service", () => ({
    AuthService: realAuthServiceModule.AuthService,
    authService: {
      register: async () => {
        if (state.registerMode === "duplicate") {
          throw new ConflictError("Email already registered");
        }

        return authResult;
      },
      login: async () => {
        if (state.loginMode === "invalid") {
          throw new AuthenticationError("Invalid credentials");
        }

        if (state.loginMode === "internal") {
          throw new Error("database unavailable");
        }

        return authResult;
      },
      refresh: async (incomingToken: string) => {
        if (!incomingToken) {
          throw new AuthenticationError("Missing refresh token");
        }

        if (state.refreshMode === "invalid" || state.refreshMode === "expired") {
          throw new AuthenticationError("Invalid refresh token");
        }

        if (state.refreshMode === "internal") {
          throw new Error("transaction failed");
        }

        return authResult;
      },
      logout: async () => {
        if (state.logoutMode === "internal") {
          throw new Error("database unavailable");
        }
      },
    },
  }));
};

const loadApp = async () => {
  await mockAuthServiceModule();
  return import("../../../src/app");
};

const postJson = (
  app: ReturnType<(typeof import("../../../src/app"))["createApp"]>,
  path: string,
  payload: unknown,
) => {
  return request(app)
    .post(path)
    .set("Content-Type", "application/json")
    .send(JSON.stringify(payload));
};

const getSetCookies = (headers: Record<string, string | string[] | undefined>) => {
  const setCookie = headers["set-cookie"];

  if (!setCookie) {
    return [];
  }

  return Array.isArray(setCookie) ? setCookie : [setCookie];
};

const expectIssuedAuthCookies = (cookies: string[]) => {
  expect(
    cookies.some(
      (cookie) =>
        cookie.startsWith("access_token=") &&
        cookie.includes("HttpOnly") &&
        cookie.includes("Secure") &&
        cookie.includes("SameSite=Strict"),
    ),
  ).toBe(true);

  expect(
    cookies.some(
      (cookie) =>
        cookie.startsWith("refresh_token=") &&
        cookie.includes("HttpOnly") &&
        cookie.includes("Secure") &&
        cookie.includes("SameSite=Strict"),
    ),
  ).toBe(true);
};

const expectClearedAuthCookies = (cookies: string[]) => {
  expect(
    cookies.some(
      (cookie) =>
        cookie.startsWith("access_token=") &&
        cookie.includes("Expires=") &&
        cookie.includes("HttpOnly"),
    ),
  ).toBe(true);

  expect(
    cookies.some(
      (cookie) =>
        cookie.startsWith("refresh_token=") &&
        cookie.includes("Expires=") &&
        cookie.includes("HttpOnly"),
    ),
  ).toBe(true);
};

afterEach(() => {
  state.registerMode = "happy";
  state.loginMode = "happy";
  state.refreshMode = "happy";
  state.logoutMode = "happy";
  mock.restore();
});

describe("auth routes", () => {
  it("POST /auth/register returns auth payload and auth cookies on success", async () => {
    const { createApp } = await loadApp();
    const response = await postJson(createApp(), "/auth/register", authCredentials);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ user: authUser });
    expectIssuedAuthCookies(getSetCookies(response.headers));
  });

  it("POST /auth/register returns 400 for invalid request bodies", async () => {
    const { createApp } = await loadApp();
    const response = await postJson(createApp(), "/auth/register", {
      email: authCredentials.email,
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Invalid request body" });
  });

  it("POST /auth/register returns 409 when the email already exists", async () => {
    state.registerMode = "duplicate";

    const { createApp } = await loadApp();
    const response = await postJson(createApp(), "/auth/register", authCredentials);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ error: "Email already registered" });
  });

  it("POST /auth/login returns auth payload and auth cookies on success", async () => {
    const { createApp } = await loadApp();
    const response = await postJson(createApp(), "/auth/login", authCredentials);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ user: authUser });
    expectIssuedAuthCookies(getSetCookies(response.headers));
  });

  it("POST /auth/login returns 401 for invalid credentials", async () => {
    state.loginMode = "invalid";

    const { createApp } = await loadApp();
    const response = await postJson(createApp(), "/auth/login", authCredentials);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Invalid credentials" });
  });

  it("POST /auth/login returns 500 for internal failures", async () => {
    state.loginMode = "internal";

    const { createApp } = await loadApp();
    const response = await postJson(createApp(), "/auth/login", authCredentials);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: "Internal server error" });
  });

  it("POST /auth/refresh returns auth payload and refreshed cookies on success", async () => {
    const { createApp } = await loadApp();
    const response = await request(createApp())
      .post("/auth/refresh")
      .set("Cookie", `refresh_token=${authResult.refreshToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ user: authUser });
    expectIssuedAuthCookies(getSetCookies(response.headers));
  });

  it("POST /auth/refresh returns 401 when the refresh cookie is missing", async () => {
    const { createApp } = await loadApp();
    const response = await request(createApp()).post("/auth/refresh");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Missing refresh token" });
  });

  it("POST /auth/refresh returns 401 for invalid refresh tokens", async () => {
    state.refreshMode = "invalid";

    const { createApp } = await loadApp();
    const response = await request(createApp())
      .post("/auth/refresh")
      .set("Cookie", "refresh_token=invalid-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Invalid refresh token" });
  });

  it("POST /auth/refresh returns 401 for expired refresh tokens", async () => {
    state.refreshMode = "expired";

    const { createApp } = await loadApp();
    const response = await request(createApp())
      .post("/auth/refresh")
      .set("Cookie", "refresh_token=expired-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Invalid refresh token" });
  });

  it("POST /auth/refresh returns 500 for internal failures", async () => {
    state.refreshMode = "internal";

    const { createApp } = await loadApp();
    const response = await request(createApp())
      .post("/auth/refresh")
      .set("Cookie", `refresh_token=${authResult.refreshToken}`);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: "Internal server error" });
  });

  it("POST /auth/logout clears auth cookies on success", async () => {
    const { createApp } = await loadApp();
    const response = await request(createApp())
      .post("/auth/logout")
      .set("Cookie", `refresh_token=${authResult.refreshToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ success: true });
    expectClearedAuthCookies(getSetCookies(response.headers));
  });

  it("POST /auth/logout returns 500 for internal failures", async () => {
    state.logoutMode = "internal";

    const { createApp } = await loadApp();
    const response = await request(createApp())
      .post("/auth/logout")
      .set("Cookie", `refresh_token=${authResult.refreshToken}`);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: "Internal server error" });
  });

  it("GET /auth/me returns the authenticated user for valid access tokens", async () => {
    const { createApp } = await loadApp();
    const response = await request(createApp())
      .get("/auth/me")
      .set("Cookie", `access_token=${createAccessToken()}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ user: authUser });
  });

  it("GET /auth/me returns 401 when the access token is missing", async () => {
    const { createApp } = await loadApp();
    const response = await request(createApp()).get("/auth/me");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Missing access token" });
  });

  it("GET /auth/me returns 401 for invalid or expired access tokens", async () => {
    const { createApp } = await loadApp();
    const response = await request(createApp())
      .get("/auth/me")
      .set("Cookie", "access_token=not-a-valid-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Invalid or expired token" });
  });
});
