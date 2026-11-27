export class AppError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
    public readonly expose = true,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function badRequest(message: string, code = "BAD_REQUEST") {
  return new AppError(message, 400, code);
}

export function unauthorized(message = "Sign in required") {
  return new AppError(message, 401, "UNAUTHORIZED");
}

export function forbidden(message = "You do not have access to this resource") {
  return new AppError(message, 403, "FORBIDDEN");
}

export function notFound(message = "Not found") {
  return new AppError(message, 404, "NOT_FOUND");
}

export function conflict(message: string, code = "CONFLICT") {
  return new AppError(message, 409, code);
}

export function unprocessable(message: string, code = "UNPROCESSABLE") {
  return new AppError(message, 422, code);
}

export function tooMany(message = "Too many requests. Try again later.") {
  return new AppError(message, 429, "RATE_LIMITED");
}

export function toPublicError(error: unknown): { status: number; message: string; code: string } {
  if (error instanceof AppError && error.expose) {
    return { status: error.status, message: error.message, code: error.code };
  }
  return { status: 500, message: "Something went wrong. Please try again.", code: "INTERNAL" };
}
