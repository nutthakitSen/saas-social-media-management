import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import type { AccessPayload, RefreshPayload } from "../types/jwt.types";

const ACCESS_EXPIRES_IN = "15m";
const REFRESH_EXPIRES_IN = "7d";

export const signAccessToken = (payload: AccessPayload): string => {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES_IN });
};

export const signRefreshToken = (payload: RefreshPayload): string => {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES_IN });
};

export const verifyAccessToken = (token: string): JwtPayload & AccessPayload => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload & AccessPayload;
};

export const verifyRefreshToken = (token: string): JwtPayload & RefreshPayload => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayload & RefreshPayload;
};

export const accessCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict" as const,
  maxAge: 15 * 60 * 1000,
};

export const refreshCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};
