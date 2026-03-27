import { prisma } from "../lib/prisma";
import {
  AuthenticationError,
  ConflictError,
  isPrismaUniqueConstraintError,
} from "../lib/errors";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../lib/jwt";
import type { AuthResult } from "../types/auth.types";
import type { AccessPayload } from "../types/jwt.types";
import type { AuthDbClient, RefreshTokenTxClient } from "../types/prisma.types";

export class AuthService {
  constructor(private readonly db: AuthDbClient = prisma) {}

  async register(email: string, password: string): Promise<AuthResult> {
    const passwordHash = await Bun.password.hash(password);

    try {
      const user = await this.db.user.create({
        data: { email, passwordHash },
        select: { id: true, email: true },
      });

      return this.issueTokens(user.id, user.email);
    } catch (error) {
      if (isPrismaUniqueConstraintError(error)) {
        throw new ConflictError("Email already registered", { cause: error });
      }

      throw error;
    }
  }

  async login(email: string, password: string): Promise<AuthResult> {
    const user = await this.db.user.findUnique({ where: { email } });
    if (!user) {
      throw new AuthenticationError("Invalid credentials");
    }

    const isValid = await Bun.password.verify(password, user.passwordHash);
    if (!isValid) {
      throw new AuthenticationError("Invalid credentials");
    }

    return this.issueTokens(user.id, user.email);
  }

  async refresh(refreshToken: string): Promise<AuthResult> {
    let payload: ReturnType<typeof verifyRefreshToken>;

    try {
      payload = verifyRefreshToken(refreshToken);
    } catch (error) {
      throw new AuthenticationError("Invalid refresh token", { cause: error });
    }

    const tokenId = payload.tokenId;

    const stored = await this.db.refreshToken.findUnique({
      where: { id: tokenId },
      include: { user: true },
    });

    if (!stored || stored.expiresAt.getTime() <= Date.now()) {
      throw new AuthenticationError("Invalid refresh token");
    }

    const validToken = await Bun.password.verify(refreshToken, stored.tokenHash);
    if (!validToken) {
      throw new AuthenticationError("Invalid refresh token");
    }

    return this.db.$transaction(async (tx) => {
      await tx.refreshToken.delete({ where: { id: stored.id } });
      return this.issueTokens(stored.user.id, stored.user.email, tx);
    });
  }

  async logout(refreshToken?: string): Promise<void> {
    if (!refreshToken) {
      return;
    }

    let payload: ReturnType<typeof verifyRefreshToken>;

    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      // Ignore invalid token input during logout.
      return;
    }

    await this.db.refreshToken.deleteMany({ where: { id: payload.tokenId } });
  }

  private async issueTokens(
    userId: string,
    email: string,
    txClient?: RefreshTokenTxClient
  ): Promise<AuthResult> {
    const tokenId = crypto.randomUUID();
    const accessPayload: AccessPayload = { sub: userId, email };
    const refreshToken = signRefreshToken({ ...accessPayload, tokenId });
    const tokenHash = await Bun.password.hash(refreshToken);
    const client = txClient ?? this.db;

    await client.refreshToken.create({
      data: {
        id: tokenId,
        userId,
        tokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      accessToken: signAccessToken(accessPayload),
      refreshToken,
      user: { id: userId, email },
    };
  }
}

export const authService = new AuthService();
