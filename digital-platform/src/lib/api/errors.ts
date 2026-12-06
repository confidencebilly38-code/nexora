export class ApiError extends Error {
  constructor(
    public readonly code: string,
    public readonly message: string,
    public readonly statusCode: number = 400,
    public readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static validation(message: string, details?: Record<string, unknown>) {
    return new ApiError('VALIDATION_ERROR', message, 400, details);
  }

  static notFound(resource: string) {
    return new ApiError('NOT_FOUND', `${resource} not found`, 404);
  }

  static unauthorized(message = 'Unauthorized') {
    return new ApiError('UNAUTHORIZED', message, 401);
  }

  static forbidden(message = 'Forbidden') {
    return new ApiError('FORBIDDEN', message, 403);
  }

  static conflict(message: string) {
    return new ApiError('CONFLICT', message, 409);
  }

  static rateLimited(retryAfter: number) {
    const error = new ApiError('RATE_LIMITED', 'Too many requests', 429);
    error.details = { retryAfter };
    return error;
  }

  static internal(message = 'Internal server error') {
    return new ApiError('SERVER_ERROR', message, 500);
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function handleApiError(error: unknown): ApiError {
  if (isApiError(error)) return error;

  if (error instanceof Error) {
    if (error.name === 'ZodError') {
      return ApiError.validation('Validation failed', { fields: (error as any).flatten?.()?.fieldErrors });
    }
    if (error.name === 'PrismaClientKnownRequestError') {
      const prismaError = error as any;
      if (prismaError.code === 'P2002') {
        return ApiError.conflict('A record with this value already exists');
      }
      if (prismaError.code === 'P2025') {
        return ApiError.notFound('Record');
      }
    }
    return ApiError.internal(error.message);
  }

  return ApiError.internal('An unknown error occurred');
}