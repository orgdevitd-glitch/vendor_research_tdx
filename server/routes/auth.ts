import type { Router } from 'express';
import { Router as createRouter } from 'express';
import { LoginSchema } from '../../shared/schemas/auth.js';
import { createAppError } from '../../shared/schemas/api.js';
import type { AuthService } from '../auth/AuthService.js';
import type { SessionService } from '../auth/SessionService.js';
import { COOKIE_NAME } from '../config/constants.js';
import { env, isProduction } from '../config/env.js';
import { loginRateLimit } from '../middleware/rateLimit.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { requireSession } from '../middleware/requireSession.js';

export function createAuthRouter(auth: AuthService, sessions: SessionService): Router {
  const router = createRouter();

  router.post('/login', loginRateLimit, validateRequest(LoginSchema), async (req, res, next) => {
    try {
      const { accessCode } = req.body as { accessCode: string };
      const ok = await auth.verifyAccessCode(accessCode);
      if (!ok) {
        res.status(401).json(createAppError('INVALID_CREDENTIALS', 'Неверный код доступа', req.requestId));
        return;
      }
      const session = await auth.createSession();
      res.cookie(COOKIE_NAME, session.id, {
        httpOnly: true,
        secure: env.COOKIE_SECURE || isProduction,
        sameSite: 'lax',
        expires: session.expiresAt,
        path: '/',
      });
      res.json({
        authenticated: true,
        expiresAt: session.expiresAt.toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/logout', async (req, res, next) => {
    try {
      const sessionId = req.cookies?.[COOKIE_NAME] as string | undefined;
      if (sessionId) await auth.destroySession(sessionId);
      res.clearCookie(COOKIE_NAME, { path: '/' });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  router.get('/session', async (req, res, next) => {
    try {
      const sessionId = req.cookies?.[COOKIE_NAME] as string | undefined;
      if (!sessionId) {
        res.json({ authenticated: false });
        return;
      }
      const session = await sessions.getSession(sessionId);
      if (!session) {
        res.clearCookie(COOKIE_NAME, { path: '/' });
        res.json({ authenticated: false });
        return;
      }
      res.json({
        authenticated: true,
        expiresAt: session.expiresAt.toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  // Feature flags for UI (authenticated)
  router.get('/features', requireSession(sessions), (_req, res) => {
    res.json({
      quickDepth: env.FEATURE_QUICK_DEPTH,
      extendedDepth: env.FEATURE_EXTENDED_DEPTH,
      mockMode: env.MOCK_RESEARCH_API,
    });
  });

  return router;
}
