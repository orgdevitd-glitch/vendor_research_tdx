import pino from 'pino';
import { env } from '../config/env.js';

export const logger = pino({
  level: env.LOG_LEVEL,
  base: { app: env.APP_NAME },
  redact: {
    paths: [
      'accessCode',
      'password',
      'authorization',
      'cookie',
      'req.headers.authorization',
      'req.headers.cookie',
      'apiKey',
      'secret',
    ],
    censor: '[REDACTED]',
  },
});
