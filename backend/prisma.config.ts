import "dotenv/config";
import { defineConfig } from "prisma/config";

const defaultDatabaseUrl = "postgresql://postgres:postgres@db:5432/auth_service?schema=public";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Prisma 7 expects the datasource URL here; use a fallback so `prisma generate`
    // can run in Docker/CI even when a runtime database URL is not injected yet.
    url: process.env.DATABASE_URL ?? defaultDatabaseUrl,
  },
});
