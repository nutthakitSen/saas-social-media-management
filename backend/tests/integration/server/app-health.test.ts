import { afterEach, describe, expect, it, mock } from "bun:test";
import request from "supertest";

import "../../helpers/setup-env";

const healthState = {
  healthy: true,
};

let realPrismaModule: typeof import("../../../src/lib/prisma") | undefined;

const loadApp = async () => {
  realPrismaModule ??= await import("../../../src/lib/prisma");

  await mock.module("../../../src/lib/prisma", () => ({
    ...realPrismaModule,
    checkDatabaseHealth: async () => {
      if (!healthState.healthy) {
        throw new Error("database unavailable");
      }
    },
  }));

  return import("../../../src/app");
};

afterEach(() => {
  healthState.healthy = true;
  mock.restore();
});

describe("GET /health", () => {
  it("returns 200 when the database probe succeeds", async () => {
    const { createApp } = await loadApp();
    const response = await request(createApp()).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("returns 503 when the database probe fails", async () => {
    healthState.healthy = false;

    const { createApp } = await loadApp();
    const response = await request(createApp()).get("/health");

    expect(response.status).toBe(503);
    expect(response.body).toEqual({ error: "Service unavailable" });
  });
});
