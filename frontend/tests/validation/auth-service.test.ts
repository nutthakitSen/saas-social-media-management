import { describe, expect, it } from "vitest";

import {
  getAuthSuccess,
  getErrorMessage,
  readJsonResponse,
} from "@/lib/auth/server";
import {
  authError,
  authSuccess,
} from "@/tests/fixtures/auth";
import {
  jsonResponse,
  textResponse,
} from "@/tests/helpers/http";

describe("getAuthSuccess", () => {
  it("returns the parsed auth success payload when it is valid", () => {
    expect(authSuccess()).toEqual(
      getAuthSuccess(authSuccess()),
    );
  });

  it("returns null for malformed upstream auth payloads", () => {
    expect(
      getAuthSuccess({
        user: {
          id: "user-1",
        },
      }),
    ).toBeNull();
  });
});

describe("getErrorMessage", () => {
  it("returns the upstream auth error when it is valid", () => {
    expect(
      getErrorMessage(authError("Access denied"), "Fallback error"),
    ).toBe("Access denied");
  });

  it("falls back when the upstream payload is malformed", () => {
    expect(
      getErrorMessage(
        {
          message: "Wrong shape",
        },
        "Fallback error",
      ),
    ).toBe("Fallback error");
  });
});

describe("readJsonResponse", () => {
  it("returns parsed JSON payloads", async () => {
    await expect(
      readJsonResponse(jsonResponse(authSuccess(), 200)),
    ).resolves.toEqual(authSuccess());
  });

  it("returns null for non-json responses", async () => {
    await expect(
      readJsonResponse(
        textResponse("not-json", 200, {
          "content-type": "text/plain",
        }),
      ),
    ).resolves.toBeNull();
  });

  it("returns null for invalid json bodies", async () => {
    const response = textResponse("{invalid-json", 200, {
      "content-type": "application/json",
    });

    await expect(readJsonResponse(response)).resolves.toBeNull();
  });
});
