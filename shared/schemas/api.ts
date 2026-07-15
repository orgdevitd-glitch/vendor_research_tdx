import { z } from 'zod';

export const AppErrorSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  details: z.unknown().optional(),
  requestId: z.string().optional(),
});

export type AppError = z.infer<typeof AppErrorSchema>;

export const ApiSuccessSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    ok: z.literal(true),
    data: dataSchema,
  });

export const ApiFailureSchema = z.object({
  ok: z.literal(false),
  error: AppErrorSchema,
});

export type ApiSuccess<T> = {
  ok: true;
  data: T;
};

export type ApiFailure = z.infer<typeof ApiFailureSchema>;

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export function apiSuccess<T>(data: T): ApiSuccess<T> {
  return { ok: true, data };
}

export function apiFailure(
  code: string,
  message: string,
  details?: unknown,
): ApiFailure {
  return {
    ok: false,
    error: details === undefined ? { code, message } : { code, message, details },
  };
}

export function createAppError(
  code: string,
  message: string,
  requestId?: string,
  details?: unknown,
): ApiFailure & { error: AppError } {
  const error: AppError = { code, message };
  if (details !== undefined) error.details = details;
  if (requestId !== undefined) error.requestId = requestId;
  return { ok: false, error };
}

export function isApiSuccess<T>(response: ApiResponse<T>): response is ApiSuccess<T> {
  return response.ok === true;
}

export function isApiFailure<T>(response: ApiResponse<T>): response is ApiFailure {
  return response.ok === false;
}
