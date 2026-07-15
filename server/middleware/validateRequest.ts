import type { RequestHandler } from 'express';
import type { ZodSchema } from 'zod';

type Target = 'body' | 'query' | 'params';

export function validateRequest<T>(schema: ZodSchema<T>, target: Target = 'body'): RequestHandler {
  return (req, _res, next) => {
    try {
      const parsed = schema.parse(req[target]);
      (req as unknown as Record<string, unknown>)[target] = parsed;
      next();
    } catch (err) {
      next(err);
    }
  };
}
