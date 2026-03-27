export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    options?: ErrorOptions
  ) {
    super(message, options);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Invalid request body", options?: ErrorOptions) {
    super(message, 400, options);
  }
}

export class AuthenticationError extends AppError {
  constructor(message = "Authentication failed", options?: ErrorOptions) {
    super(message, 401, options);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Conflict", options?: ErrorOptions) {
    super(message, 409, options);
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message = "Service unavailable", options?: ErrorOptions) {
    super(message, 503, options);
  }
}

export const isPrismaUniqueConstraintError = (
  error: unknown
): error is { code: string } => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string" &&
    (error as { code: string }).code === "P2002"
  );
};
