import { z } from "zod";

export const authUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
});

export const authErrorCodeSchema = z.enum([
  "AUTH_REQUIRED",
  "AUTH_EXPIRED",
  "FORBIDDEN",
]);

export const authSuccessResponseSchema = z.object({
  user: authUserSchema,
});

export const authErrorResponseSchema = z.object({
  error: z.string(),
  code: authErrorCodeSchema.optional(),
});

export const signinSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Work email is required.")
    .email("Enter a valid work email."),
  password: z
    .string()
    .min(1, "Password is required.")
    .min(8, "Password must be at least 8 characters."),
});

export type SigninInput = z.infer<typeof signinSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
export type AuthErrorCode = z.infer<typeof authErrorCodeSchema>;
export type AuthSuccessResponse = z.infer<typeof authSuccessResponseSchema>;
export type AuthErrorResponse = z.infer<typeof authErrorResponseSchema>;

export const signupSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, "Work email is required.")
      .email("Enter a valid work email."),
    password: z
      .string()
      .min(1, "Password is required.")
      .min(8, "Password must be at least 8 characters."),
    confirmPassword: z
      .string()
      .min(1, "Please confirm your password.")
      .min(8, "Password must be at least 8 characters."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type SignupInput = z.infer<typeof signupSchema>;
