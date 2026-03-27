import { env } from "./config/env";
import { createApp } from "./app";
import { logger } from "./lib/logger";

const app = createApp();

app.listen(env.PORT, () => {
  logger.info("server_started", { port: env.PORT, nodeEnv: env.NODE_ENV });
});
