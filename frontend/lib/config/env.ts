import { z } from "zod";

const authEnvSchema = z.object({
  AUTH_SERVICE_URL: z
    .string()
    .trim()
    .min(1, "AUTH_SERVICE_URL is required.")
    .url("AUTH_SERVICE_URL must be a valid URL."),
  AUTH_ACCESS_COOKIE_HINT_NAMES: z
    .string()
    .trim()
    .min(1, "AUTH_ACCESS_COOKIE_HINT_NAMES is required."),
  AUTH_REFRESH_COOKIE_HINT_NAMES: z
    .string()
    .trim()
    .min(1, "AUTH_REFRESH_COOKIE_HINT_NAMES is required."),
});

function parseCookieHintNames(name: string, value: string) {
  const cookieNames = value
    .split(",")
    .map((segment) => segment.trim())
    .filter(Boolean);

  if (cookieNames.length === 0) {
    throw new Error(`${name} must include at least one cookie name.`);
  }

  return cookieNames;
}

export function parseAuthEnv(source: NodeJS.ProcessEnv) {
  const parsed = authEnvSchema.safeParse(source);

  if (!parsed.success) {
    const message = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");

    throw new Error(`Invalid auth environment variables: ${message}`);
  }

  return {
    AUTH_SERVICE_URL: parsed.data.AUTH_SERVICE_URL,
    AUTH_ACCESS_COOKIE_HINT_NAMES: parseCookieHintNames(
      "AUTH_ACCESS_COOKIE_HINT_NAMES",
      parsed.data.AUTH_ACCESS_COOKIE_HINT_NAMES,
    ),
    AUTH_REFRESH_COOKIE_HINT_NAMES: parseCookieHintNames(
      "AUTH_REFRESH_COOKIE_HINT_NAMES",
      parsed.data.AUTH_REFRESH_COOKIE_HINT_NAMES,
    ),
  };
}

export const env = parseAuthEnv(process.env);
