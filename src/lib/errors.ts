export type ErrorCode =
  | "INVALID_INPUT"
  | "UNSUPPORTED_HOST"
  | "REPO_NOT_FOUND"
  | "RATE_LIMITED"
  | "TIMEOUT"
  | "EMPTY_REPO"
  | "GITHUB_ERROR"
  | "TOO_MANY_REQUESTS"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly hint?: string;

  constructor(
    code: ErrorCode,
    message: string,
    statusCode = 400,
    hint?: string
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
    this.hint = hint;
  }
}

export function toErrorPayload(err: unknown): {
  statusCode: number;
  code: ErrorCode;
  message: string;
  hint?: string;
} {
  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode,
      code: err.code,
      message: err.message,
      hint: err.hint,
    };
  }

  return {
    statusCode: 500,
    code: "INTERNAL_ERROR",
    message: "Something went wrong while analysing this repository.",
    hint: "Please try again in a moment.",
  };
}
