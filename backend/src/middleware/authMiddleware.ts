import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../lib/jwt";

export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const token = req.cookies.access_token as string | undefined;

  if (!token) {
    res.status(401).json({ error: "Missing access token" });
    return;
  }

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
};
