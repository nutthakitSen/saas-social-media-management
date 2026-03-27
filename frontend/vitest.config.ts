import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "validation",
          environment: "node",
          include: ["tests/validation/**/*.test.ts"],
          setupFiles: ["./tests/helpers/setup-env.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "integration-server",
          environment: "node",
          include: ["tests/integration/server/**/*.test.ts"],
          setupFiles: ["./tests/helpers/setup-env.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "integration-client",
          environment: "jsdom",
          include: [
            "tests/integration/client/**/*.test.ts",
            "tests/integration/client/**/*.test.tsx",
          ],
          setupFiles: [
            "./tests/helpers/setup-env.ts",
            "./tests/helpers/setup-client.ts",
          ],
        },
      },
    ],
  },
});
