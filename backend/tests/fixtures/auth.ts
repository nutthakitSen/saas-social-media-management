import "../helpers/setup-env";

import { signAccessToken, signRefreshToken } from "../../src/lib/jwt";
import type { AuthResult, AuthUser, CredentialsInput } from "../../src/types/auth.types";
import type { AccessPayload, RefreshPayload } from "../../src/types/jwt.types";

export const authUser: AuthUser = {
  id: "user-1",
  email: "user@example.com",
};

export const authCredentials: CredentialsInput = {
  email: authUser.email,
  password: "Password123",
};

export const authResult: AuthResult = {
  accessToken: "access-token",
  refreshToken: "refresh-token",
  user: authUser,
};

export const createAccessToken = (
  overrides: Partial<AccessPayload> = {},
) => {
  return signAccessToken({
    sub: authUser.id,
    email: authUser.email,
    ...overrides,
  });
};

export const createRefreshToken = (
  overrides: Partial<RefreshPayload> = {},
) => {
  return signRefreshToken({
    sub: authUser.id,
    email: authUser.email,
    tokenId: "token-1",
    ...overrides,
  });
};
