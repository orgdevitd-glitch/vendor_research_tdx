import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { createAppError } from '../../shared/schemas/api.js';

export const loginRateLimit = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_ATTEMPTS,
  standardHeaders: true,
  legacyHeaders: false,
  message: createAppError('RATE_LIMITED', 'Слишком много попыток. Попробуйте позже.'),
  handler: (_req, res, _next, options) => {
    res.status(429).json(options.message);
  },
});
