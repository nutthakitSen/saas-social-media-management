import { describe, expect, it } from "vitest";

import { parseAuthEnv } from "@/lib/config/env";

function createProcessEnv(
  overrides: Partial<NodeJS.ProcessEnv> = {},
): NodeJS.ProcessEnv {
  return {
    NODE_ENV: "test",
    ...overrides,
  };
}

describe("parseAuthEnv", () => {
  it("throws when required auth env values are missing", () => {
    expect(() => parseAuthEnv(createProcessEnv())).toThrow(/AUTH_SERVICE_URL/);
  });

  it("throws when required auth env values are empty", () => {
    expect(() =>
      parseAuthEnv(
        createProcessEnv({
        AUTH_SERVICE_URL: "   ",
        AUTH_ACCESS_COOKIE_HINT_NAMES: " ",
        AUTH_REFRESH_COOKIE_HINT_NAMES: "",
        }),
      ),
    ).toThrow(
      /AUTH_SERVICE_URL|AUTH_ACCESS_COOKIE_HINT_NAMES|AUTH_REFRESH_COOKIE_HINT_NAMES/,
    );
  });

  it("parses comma-separated cookie hint names", () => {
    expect(
      parseAuthEnv(
        createProcessEnv({
        AUTH_SERVICE_URL: "http://127.0.0.1:4000",
        AUTH_ACCESS_COOKIE_HINT_NAMES:
          "access_token, access_token_backup",
        AUTH_REFRESH_COOKIE_HINT_NAMES:
          "refresh_token, refresh_token_backup",
        }),
      ),
    ).toEqual({
      AUTH_SERVICE_URL: "http://127.0.0.1:4000",
      AUTH_ACCESS_COOKIE_HINT_NAMES: [
        "access_token",
        "access_token_backup",
      ],
      AUTH_REFRESH_COOKIE_HINT_NAMES: [
        "refresh_token",
        "refresh_token_backup",
      ],
    });
  });
});
