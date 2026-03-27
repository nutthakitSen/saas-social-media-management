import type {
  AuthErrorCode,
  AuthSuccessResponse,
  AuthUser,
} from "@/lib/auth/schema";

export function makeAuthUser(
  overrides: Partial<AuthUser> = {},
): AuthUser {
  return {
    id: "user-1",
    email: "team@example.com",
    ...overrides,
  };
}

export function authSuccess(
  overrides: Partial<AuthUser> = {},
): AuthSuccessResponse {
  return {
    user: makeAuthUser(overrides),
  };
}

export function authError(
  error = "Unauthorized",
  code?: AuthErrorCode,
) {
  return code
    ? {
        error,
        code,
      }
    : {
        error,
      };
}
