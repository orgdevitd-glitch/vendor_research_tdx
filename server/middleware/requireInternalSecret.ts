import type { RequestHandler } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from '../lib/AppError.js';

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export const requireInternalSecret: RequestHandler = (req, _res, next) => {
  const header = req.header('x-internal-secret') ?? '';
  if (!header || !safeEqual(header, env.INTERNAL_TASK_SECRET)) {
    next(new AppError('FORBIDDEN', 'Доступ запрещён', 403));
    return;
  }
  next();
};
