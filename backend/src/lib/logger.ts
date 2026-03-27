type LogLevel = "INFO" | "WARN" | "ERROR";

type LogContext = Record<string, unknown>;

const SENSITIVE_KEY_PATTERN = /password|token|secret|authorization|cookie/i;

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};

const sanitizeValue = (value: unknown, key?: string): unknown => {
  if (key && SENSITIVE_KEY_PATTERN.test(key)) {
    return "[REDACTED]";
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }

  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([entryKey, entryValue]) => [
        entryKey,
        sanitizeValue(entryValue, entryKey),
      ])
    );
  }

  return value;
};

const serializeError = (error: unknown) => {
  if (!(error instanceof Error)) {
    return sanitizeValue(error);
  }

  const errorDetails: Record<string, unknown> = {
    name: error.name,
    message: error.message,
  };

  if (process.env.NODE_ENV !== "production" && error.stack) {
    errorDetails.stack = error.stack;
  }

  if ("cause" in error && error.cause) {
    errorDetails.cause = serializeError(error.cause);
  }

  return sanitizeValue(errorDetails);
};

const writeLog = (level: LogLevel, message: string, context: LogContext = {}) => {
  const payload = sanitizeValue({
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context,
  });

  const output = JSON.stringify(payload);

  if (level === "ERROR") {
    console.error(output);
    return;
  }

  console.log(output);
};

export const logger = {
  info(message: string, context?: LogContext) {
    writeLog("INFO", message, context);
  },
  warn(message: string, context?: LogContext) {
    writeLog("WARN", message, context);
  },
  error(message: string, error: unknown, context?: LogContext) {
    writeLog("ERROR", message, {
      ...context,
      error: serializeError(error),
    });
  },
};
