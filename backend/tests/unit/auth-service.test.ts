import { beforeAll, describe, expect, it } from "bun:test";

import "../helpers/setup-env";

import type { AuthDbClient } from "../../src/types/prisma.types";
import { authCredentials, authUser, createRefreshToken } from "../fixtures/auth";

let AuthServiceCtor: typeof import("../../src/services/auth.service").AuthService;
let AuthenticationErrorCtor: typeof import("../../src/lib/errors").AuthenticationError;
let ConflictErrorCtor: typeof import("../../src/lib/errors").ConflictError;

beforeAll(async () => {
  ({ AuthService: AuthServiceCtor } = await import("../../src/services/auth.service"));
  ({
    AuthenticationError: AuthenticationErrorCtor,
    ConflictError: ConflictErrorCtor,
  } = await import("../../src/lib/errors"));
});

describe("AuthService", () => {
  it("register hashes the password and stores a hashed refresh token", async () => {
    let createdPasswordHash = "";
    let storedRefreshTokenHash = "";

    const db = {
      user: {
        create: async ({ data }: { data: { email: string; passwordHash: string } }) => {
          createdPasswordHash = data.passwordHash;
          return { id: authUser.id, email: data.email };
        },
      },
      refreshToken: {
        create: async ({ data }: { data: { tokenHash: string } }) => {
          storedRefreshTokenHash = data.tokenHash;
          return data;
        },
      },
      $transaction: async () => {
        throw new Error("Unexpected transaction call");
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);
    const result = await service.register(authCredentials.email, authCredentials.password);

    expect(createdPasswordHash).not.toBe(authCredentials.password);
    expect(await Bun.password.verify(authCredentials.password, createdPasswordHash)).toBe(true);
    expect(await Bun.password.verify(result.refreshToken, storedRefreshTokenHash)).toBe(true);
    expect(result.user).toEqual(authUser);
  });

  it("register maps duplicate email errors to ConflictError", async () => {
    const duplicateError = Object.assign(new Error("duplicate"), { code: "P2002" });
    const db = {
      user: {
        create: async () => {
          throw duplicateError;
        },
      },
      refreshToken: {
        create: async () => {
          throw new Error("Should not store refresh token");
        },
      },
      $transaction: async () => {
        throw new Error("Unexpected transaction call");
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);

    await expect(service.register(authCredentials.email, authCredentials.password)).rejects
      .toBeInstanceOf(ConflictErrorCtor);
  });

  it("register rethrows unexpected database errors", async () => {
    const dbError = new Error("database unavailable");
    const db = {
      user: {
        create: async () => {
          throw dbError;
        },
      },
      refreshToken: {
        create: async () => {
          throw new Error("Should not store refresh token");
        },
      },
      $transaction: async () => {
        throw new Error("Unexpected transaction call");
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);

    await expect(service.register(authCredentials.email, authCredentials.password)).rejects.toBe(
      dbError,
    );
  });

  it("login issues tokens and persists a hashed refresh token on success", async () => {
    let storedRefreshTokenHash = "";
    const db = {
      user: {
        findUnique: async () => ({
          id: authUser.id,
          email: authUser.email,
          passwordHash: await Bun.password.hash(authCredentials.password),
        }),
      },
      refreshToken: {
        create: async ({ data }: { data: { tokenHash: string } }) => {
          storedRefreshTokenHash = data.tokenHash;
          return data;
        },
      },
      $transaction: async () => {
        throw new Error("Unexpected transaction call");
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);
    const result = await service.login(authCredentials.email, authCredentials.password);

    expect(result.user).toEqual(authUser);
    expect(result.accessToken).toBeString();
    expect(result.refreshToken).toBeString();
    expect(await Bun.password.verify(result.refreshToken, storedRefreshTokenHash)).toBe(true);
  });

  it("login rejects unknown users with AuthenticationError", async () => {
    const db = {
      user: {
        findUnique: async () => null,
      },
      refreshToken: {
        create: async () => {
          throw new Error("Should not store refresh token");
        },
      },
      $transaction: async () => {
        throw new Error("Unexpected transaction call");
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);

    await expect(service.login("missing@example.com", authCredentials.password)).rejects
      .toBeInstanceOf(AuthenticationErrorCtor);
  });

  it("login rejects invalid passwords with AuthenticationError", async () => {
    const db = {
      user: {
        findUnique: async () => ({
          id: authUser.id,
          email: authUser.email,
          passwordHash: await Bun.password.hash("DifferentPassword123"),
        }),
      },
      refreshToken: {
        create: async () => {
          throw new Error("Should not store refresh token");
        },
      },
      $transaction: async () => {
        throw new Error("Unexpected transaction call");
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);

    await expect(service.login(authCredentials.email, authCredentials.password)).rejects
      .toBeInstanceOf(AuthenticationErrorCtor);
  });

  it("refresh rotates the stored refresh token inside a transaction", async () => {
    let deletedTokenId = "";
    let createdRefreshTokenRecord: { userId: string; tokenHash: string } | undefined;
    const originalToken = createRefreshToken({
      tokenId: "token-1",
    });

    const db = {
      refreshToken: {
        findUnique: async () => ({
          id: "token-1",
          tokenHash: await Bun.password.hash(originalToken),
          expiresAt: new Date(Date.now() + 60_000),
          user: authUser,
        }),
      },
      $transaction: async (
        callback: (tx: {
          refreshToken: {
            delete: (args: { where: { id: string } }) => Promise<void>;
            create: (args: { data: { userId: string; tokenHash: string } }) => Promise<unknown>;
          };
        }) => Promise<unknown>,
      ) =>
        callback({
          refreshToken: {
            delete: async ({ where }) => {
              deletedTokenId = where.id;
            },
            create: async ({ data }) => {
              createdRefreshTokenRecord = data;
              return data;
            },
          },
        }),
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);
    const result = await service.refresh(originalToken);

    expect(deletedTokenId).toBe("token-1");
    expect(createdRefreshTokenRecord?.userId).toBe(authUser.id);
    expect(result.refreshToken).not.toBe(originalToken);
    expect(
      await Bun.password.verify(result.refreshToken, createdRefreshTokenRecord?.tokenHash ?? ""),
    ).toBe(true);
  });

  it("refresh rejects invalid JWT input", async () => {
    const db = {
      refreshToken: {
        findUnique: async () => null,
      },
      $transaction: async () => {
        throw new Error("Unexpected transaction call");
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);

    await expect(service.refresh("not-a-jwt")).rejects.toBeInstanceOf(AuthenticationErrorCtor);
  });

  it("refresh rejects when the stored token cannot be found", async () => {
    const refreshToken = createRefreshToken({
      tokenId: "missing-token",
    });
    const db = {
      refreshToken: {
        findUnique: async () => null,
      },
      $transaction: async () => {
        throw new Error("Unexpected transaction call");
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);

    await expect(service.refresh(refreshToken)).rejects.toBeInstanceOf(AuthenticationErrorCtor);
  });

  it("refresh rejects expired stored tokens", async () => {
    const refreshToken = createRefreshToken({
      tokenId: "expired-token",
    });
    const db = {
      refreshToken: {
        findUnique: async () => ({
          id: "expired-token",
          tokenHash: await Bun.password.hash(refreshToken),
          expiresAt: new Date(Date.now() - 1_000),
          user: authUser,
        }),
      },
      $transaction: async () => {
        throw new Error("Unexpected transaction call");
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);

    await expect(service.refresh(refreshToken)).rejects.toBeInstanceOf(AuthenticationErrorCtor);
  });

  it("refresh rejects token-hash mismatches", async () => {
    const refreshToken = createRefreshToken({
      tokenId: "mismatch-token",
    });
    const db = {
      refreshToken: {
        findUnique: async () => ({
          id: "mismatch-token",
          tokenHash: await Bun.password.hash(
            createRefreshToken({
              tokenId: "different-token",
            }),
          ),
          expiresAt: new Date(Date.now() + 60_000),
          user: authUser,
        }),
      },
      $transaction: async () => {
        throw new Error("Unexpected transaction call");
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);

    await expect(service.refresh(refreshToken)).rejects.toBeInstanceOf(AuthenticationErrorCtor);
  });

  it("refresh rethrows transaction failures", async () => {
    const refreshToken = createRefreshToken({
      tokenId: "token-transaction",
    });
    const db = {
      refreshToken: {
        findUnique: async () => ({
          id: "token-transaction",
          tokenHash: await Bun.password.hash(refreshToken),
          expiresAt: new Date(Date.now() + 60_000),
          user: authUser,
        }),
      },
      $transaction: async () => {
        throw new Error("transaction failed");
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);

    await expect(service.refresh(refreshToken)).rejects.toThrow("transaction failed");
  });

  it("logout deletes the stored token id for valid refresh tokens", async () => {
    const refreshToken = createRefreshToken({
      tokenId: "token-logout",
    });
    let deletedTokenId = "";
    let deleteManyCalls = 0;

    const db = {
      refreshToken: {
        deleteMany: async ({ where }: { where: { id: string } }) => {
          deleteManyCalls += 1;
          deletedTokenId = where.id;
          return { count: 1 };
        },
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);

    await expect(service.logout(refreshToken)).resolves.toBeUndefined();
    expect(deleteManyCalls).toBe(1);
    expect(deletedTokenId).toBe("token-logout");
  });

  it("logout is idempotent for missing or invalid refresh tokens", async () => {
    let deleteManyCalls = 0;

    const db = {
      refreshToken: {
        deleteMany: async () => {
          deleteManyCalls += 1;
          return { count: 0 };
        },
      },
    } as unknown as AuthDbClient;

    const service = new AuthServiceCtor(db);

    await expect(service.logout()).resolves.toBeUndefined();
    await expect(service.logout("not-a-jwt")).resolves.toBeUndefined();
    expect(deleteManyCalls).toBe(0);
  });
});
