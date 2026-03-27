import { describe, expect, it } from "bun:test";

import { parseEnv } from "../../src/config/env";

describe("parseEnv", () => {
  it("applies defaults for PORT and NODE_ENV when they are omitted", () => {
    const parsed = parseEnv({
      DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/auth_service?schema=public",
      JWT_ACCESS_SECRET: "test_access_secret_123456",
      JWT_REFRESH_SECRET: "test_refresh_secret_123456",
    });

    expect(parsed.PORT).toBe(3000);
    expect(parsed.NODE_ENV).toBe("development");
  });

  it("requires DATABASE_URL and long JWT secrets", () => {
    expect(() =>
      parseEnv({
        DATABASE_URL: "",
        JWT_ACCESS_SECRET: "test_access_secret_123456",
        JWT_REFRESH_SECRET: "test_refresh_secret_123456",
      }),
    ).toThrow();

    expect(() =>
      parseEnv({
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/auth_service?schema=public",
        JWT_ACCESS_SECRET: "short",
        JWT_REFRESH_SECRET: "test_refresh_secret_123456",
      }),
    ).toThrow();

    expect(() =>
      parseEnv({
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/auth_service?schema=public",
        JWT_ACCESS_SECRET: "test_access_secret_123456",
        JWT_REFRESH_SECRET: "short",
      }),
    ).toThrow();
  });
});
