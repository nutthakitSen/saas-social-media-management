import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import {
  accessCookieOptions,
  refreshCookieOptions,
} from "../lib/jwt";
import { AuthenticationError, ValidationError } from "../lib/errors";
import {
  authCredentialsSchema,
  authSuccessResponseSchema,
  logoutResponseSchema,
} from "../schemas/auth.schema";
import { authService } from "../services/auth.service";
import type { AuthResult } from "../types/auth.types";

const sendAuthResponse = (res: Response, payload: AuthResult) => {
  const responseBody = authSuccessResponseSchema.parse({ user: payload.user });
  res
    .cookie("access_token", payload.accessToken, accessCookieOptions)
    .cookie("refresh_token", payload.refreshToken, refreshCookieOptions)
    .status(200)
    .json(responseBody);
};

const parseCredentials = (req: Request) => {
  try {
    return authCredentialsSchema.parse(req.body);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ValidationError("Invalid request body", { cause: error });
    }

    throw error;
  }
};

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  let credentials: ReturnType<typeof parseCredentials>;

  try {
    credentials = parseCredentials(req);
  } catch (error) {
    next(error);
    return;
  }

  try {
    const result = await authService.register(credentials.email, credentials.password);
    sendAuthResponse(res, result);
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  let credentials: ReturnType<typeof parseCredentials>;

  try {
    credentials = parseCredentials(req);
  } catch (error) {
    next(error);
    return;
  }

  try {
    const result = await authService.login(credentials.email, credentials.password);
    sendAuthResponse(res, result);
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const refreshToken = req.cookies.refresh_token as string | undefined;
  if (!refreshToken) {
    next(new AuthenticationError("Missing refresh token"));
    return;
  }

  try {
    const result = await authService.refresh(refreshToken);
    sendAuthResponse(res, result);
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await authService.logout(req.cookies.refresh_token as string | undefined);
    res
      .clearCookie("access_token", accessCookieOptions)
      .clearCookie("refresh_token", refreshCookieOptions)
      .status(200)
      .json(logoutResponseSchema.parse({ success: true }));
  } catch (error) {
    next(error);
  }
};

export const me = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    next(new AuthenticationError("Unauthorized"));
    return;
  }

  res
    .status(200)
    .json(authSuccessResponseSchema.parse({ user: { id: req.user.sub, email: req.user.email } }));
};
