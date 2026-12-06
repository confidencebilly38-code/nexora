import { NextResponse } from 'next/server';
import { z } from 'zod';

export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.unknown().optional(),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.unknown()).optional(),
  }).optional(),
  meta: z.object({
    pagination: z.object({
      page: z.number(),
      limit: z.number(),
      total: z.number(),
      totalPages: z.number(),
    }).optional(),
    timestamp: z.string(),
  }).optional(),
});

export type ApiResponse<T = unknown> = z.infer<typeof ApiResponseSchema> & { data?: T };

export function successResponse<T>(
  data: T,
  meta?: ApiResponse['meta'],
  status = 200
): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      meta: {
        ...meta,
        timestamp: new Date().toISOString(),
      },
    },
    { status }
  );
}

export function errorResponse(
  code: string,
  message: string,
  status = 400,
  details?: Record<string, unknown>
): NextResponse<ApiResponse> {
  return NextResponse.json(
    {
      success: false,
      error: { code, message, details },
      meta: { timestamp: new Date().toISOString() },
    },
    { status }
  );
}

export function paginatedResponse<T>(
  data: T[],
  page: number,
  limit: number,
  total: number
): NextResponse<ApiResponse<T[]>> {
  const totalPages = Math.ceil(total / limit);
  return successResponse(data, {
    pagination: { page, limit, total, totalPages },
  });
}

export function validationErrorResponse(errors: z.ZodError): NextResponse<ApiResponse> {
  return errorResponse(
    'VALIDATION_ERROR',
    'Invalid request data',
    400,
    { fields: errors.flatten().fieldErrors }
  );
}

export function notFoundResponse(resource = 'Resource'): NextResponse<ApiResponse> {
  return errorResponse('NOT_FOUND', `${resource} not found`, 404);
}

export function unauthorizedResponse(message = 'Unauthorized'): NextResponse<ApiResponse> {
  return errorResponse('UNAUTHORIZED', message, 401);
}

export function forbiddenResponse(message = 'Forbidden'): NextResponse<ApiResponse> {
  return errorResponse('FORBIDDEN', message, 403);
}

export function serverErrorResponse(message = 'Internal server error'): NextResponse<ApiResponse> {
  return errorResponse('SERVER_ERROR', message, 500);
}

export function rateLimitResponse(retryAfter: number): NextResponse<ApiResponse> {
  return errorResponse('RATE_LIMITED', 'Too many requests', 429, { retryAfter });
}