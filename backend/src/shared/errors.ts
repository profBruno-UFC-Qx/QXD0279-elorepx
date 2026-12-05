export class AppError extends Error {
  readonly details?: unknown
  constructor(message: string, details?: unknown) {
    super(message)
    this.details = details
  }
}

export class ValidationError extends AppError {}
export class UnauthorizedError extends AppError {}
export class ForbiddenError extends AppError {}
export class NotFoundError extends AppError {}
export class ConflictError extends AppError {}