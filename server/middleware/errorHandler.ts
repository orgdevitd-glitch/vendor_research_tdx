import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { createAppError } from '../../shared/schemas/api.js';
import { isAppError } from '../lib/AppError.js';
import { logger } from '../monitoring/logger.js';

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json(createAppError('NOT_FOUND', 'Ресурс не найден'));
};

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const requestId = req.requestId;

  if (err instanceof ZodError) {
    res.status(400).json(
      createAppError('VALIDATION_ERROR', 'Проверьте введённые данные', requestId, err.flatten()),
    );
    return;
  }

  if (isAppError(err)) {
    if (err.statusCode >= 500) {
      logger.error({ err, requestId, code: err.code }, 'AppError');
    }
    res.status(err.statusCode).json(createAppError(err.code, err.message, requestId, err.details));
    return;
  }

  logger.error({ err, requestId }, 'Unhandled error');
  res
    .status(500)
    .json(createAppError('INTERNAL_ERROR', 'Внутренняя ошибка сервера', requestId));
};
