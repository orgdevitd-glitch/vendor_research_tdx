import type { AppError } from '@shared/schemas/api';

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;
  readonly requestId?: string;

  constructor(error: AppError, status: number) {
    super(error.message);
    this.name = 'ApiClientError';
    this.code = error.code;
    this.status = status;
    this.details = error.details;
    this.requestId = error.requestId;
  }
}

function isAppErrorPayload(value: unknown): value is { error: AppError } | AppError {
  if (!value || typeof value !== 'object') return false;
  const obj = value as Record<string, unknown>;
  if ('error' in obj && obj.error && typeof obj.error === 'object') {
    const err = obj.error as Record<string, unknown>;
    return typeof err.code === 'string' && typeof err.message === 'string';
  }
  return typeof obj.code === 'string' && typeof obj.message === 'string';
}

function extractAppError(payload: unknown): AppError | null {
  if (!isAppErrorPayload(payload)) return null;
  if ('error' in (payload as object) && (payload as { error: AppError }).error) {
    return (payload as { error: AppError }).error;
  }
  return payload as AppError;
}

export async function apiClient<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(path, {
    ...init,
    credentials: 'include',
    headers,
  });

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const payload: unknown = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const appError = extractAppError(payload) ?? {
      code: response.status === 429 ? 'RATE_LIMITED' : 'REQUEST_FAILED',
      message:
        response.status === 429
          ? 'Слишком много попыток. Попробуйте позже.'
          : 'Не удалось выполнить запрос',
    };
    throw new ApiClientError(appError, response.status);
  }

  return payload as T;
}
