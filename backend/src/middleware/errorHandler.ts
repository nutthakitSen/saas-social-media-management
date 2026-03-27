import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/errors";
import { logger } from "../lib/logger";
import { errorResponseSchema } from "../schemas/auth.schema";

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error("request_failed", err, {
        method: req.method,
        path: req.path,
        statusCode: err.statusCode,
      });
    } else {
      logger.warn("request_failed", {
        method: req.method,
        path: req.path,
        statusCode: err.statusCode,
        errorName: err.name,
      });
    }

    res.status(err.statusCode).json(errorResponseSchema.parse({ error: err.message }));
    return;
  }

  logger.error("request_failed", err, {
    method: req.method,
    path: req.path,
    statusCode: 500,
  });
  res.status(500).json(errorResponseSchema.parse({ error: "Internal server error" }));
};
