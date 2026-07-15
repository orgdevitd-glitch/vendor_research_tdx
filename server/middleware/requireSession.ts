import type { RequestHandler } from 'express';
import { AppError } from '../lib/AppError.js';
import type { SessionService } from '../auth/SessionService.js';
import { COOKIE_NAME } from '../config/constants.js';

declare module 'express-serve-static-core' {
  interface Request {
    sessionId?: string;
    session?: {
      id: string;
      expiresAt: Date;
    };
  }
}

export function requireSession(sessionService: SessionService): RequestHandler {
  return async (req, _res, next) => {
    try {
      const sessionId = req.cookies?.[COOKIE_NAME] as string | undefined;
      if (!sessionId) {
        throw new AppError('UNAUTHORIZED', 'Требуется авторизация', 401);
      }
      const session = await sessionService.getSession(sessionId);
      if (!session) {
        throw new AppError('UNAUTHORIZED', 'Сессия истекла', 401);
      }
      req.sessionId = session.id;
      req.session = session;
      next();
    } catch (err) {
      next(err);
    }
  };
}
