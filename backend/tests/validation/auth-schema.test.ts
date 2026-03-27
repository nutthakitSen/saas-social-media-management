import { describe, expect, it } from "bun:test";

import { authCredentialsSchema } from "../../src/schemas/auth.schema";
import { authCredentials } from "../fixtures/auth";

describe("authCredentialsSchema", () => {
  it("accepts valid credentials", () => {
    const parsed = authCredentialsSchema.safeParse(authCredentials);

    expect(parsed.success).toBe(true);
  });

  it("rejects invalid email addresses", () => {
    const parsed = authCredentialsSchema.safeParse({
      ...authCredentials,
      email: "not-an-email",
    });

    expect(parsed.success).toBe(false);
  });

  it("rejects passwords shorter than 8 characters", () => {
    const parsed = authCredentialsSchema.safeParse({
      ...authCredentials,
      password: "short",
    });

    expect(parsed.success).toBe(false);
  });
});
