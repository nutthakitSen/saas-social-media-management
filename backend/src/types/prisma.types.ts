import type { Prisma, PrismaClient } from "../../generated/prisma/client";

export type AuthDbClient = Pick<PrismaClient, "user" | "refreshToken" | "$transaction">;
export type RefreshTokenTxClient = Pick<Prisma.TransactionClient, "refreshToken">;
export type HealthDbClient = Pick<PrismaClient, "$queryRaw">;
