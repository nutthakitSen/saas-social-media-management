import { describe, expect, it } from "vitest";

import {
  signinSchema,
  signupSchema,
} from "@/lib/auth/schema";

describe("signinSchema", () => {
  it("rejects invalid email addresses", () => {
    const result = signinSchema.safeParse({
      email: "not-an-email",
      password: "password123",
    });

    expect(result.success).toBe(false);

    if (result.success) {
      return;
    }

    expect(result.error.flatten().fieldErrors.email).toContain(
      "Enter a valid work email.",
    );
  });

  it("rejects short passwords", () => {
    const result = signinSchema.safeParse({
      email: "team@example.com",
      password: "short",
    });

    expect(result.success).toBe(false);

    if (result.success) {
      return;
    }

    expect(result.error.flatten().fieldErrors.password).toContain(
      "Password must be at least 8 characters.",
    );
  });
});

describe("signupSchema", () => {
  it("rejects mismatched password confirmation", () => {
    const result = signupSchema.safeParse({
      email: "team@example.com",
      password: "password123",
      confirmPassword: "different123",
    });

    expect(result.success).toBe(false);

    if (result.success) {
      return;
    }

    expect(result.error.flatten().fieldErrors.confirmPassword).toContain(
      "Passwords do not match.",
    );
  });

  it("rejects short confirmation passwords", () => {
    const result = signupSchema.safeParse({
      email: "team@example.com",
      password: "password123",
      confirmPassword: "short",
    });

    expect(result.success).toBe(false);

    if (result.success) {
      return;
    }

    expect(result.error.flatten().fieldErrors.confirmPassword).toContain(
      "Password must be at least 8 characters.",
    );
  });
});
