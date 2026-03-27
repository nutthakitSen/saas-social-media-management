import cookieParser from "cookie-parser";
import express from "express";
import { ServiceUnavailableError } from "./lib/errors";
import { checkDatabaseHealth } from "./lib/prisma";
import { authRouter } from "./routes/auth.routes";
import { errorHandler } from "./middleware/errorHandler";

export const createApp = () => {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());

  app.get("/health", async (_req, res, next) => {
    try {
      await checkDatabaseHealth();
      res.status(200).json({ status: "ok" });
    } catch (error) {
      next(new ServiceUnavailableError("Service unavailable", { cause: error }));
    }
  });

  app.use("/auth", authRouter);
  app.use(errorHandler);

  return app;
};
