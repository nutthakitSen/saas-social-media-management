import { z } from "zod";
import type {
  AuthCredentialsRequestDto,
  AuthSuccessResponseDto,
  AuthUserResponseDto,
  ErrorResponseDto,
  LogoutResponseDto,
} from "./auth.dto";

export const authCredentialsSchema: z.ZodType<AuthCredentialsRequestDto> = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const authUserResponseSchema: z.ZodType<AuthUserResponseDto> = z.object({
  id: z.string(),
  email: z.string().email(),
});

export const authSuccessResponseSchema: z.ZodType<AuthSuccessResponseDto> = z.object({
  user: authUserResponseSchema,
});

export const errorResponseSchema: z.ZodType<ErrorResponseDto> = z.object({
  error: z.string(),
});

export const logoutResponseSchema: z.ZodType<LogoutResponseDto> = z.object({
  success: z.boolean(),
});
