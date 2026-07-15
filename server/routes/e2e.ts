import type { SessionService } from '../auth/SessionService.js';
import type { AuthService } from '../auth/AuthService.js';
import { Router as createRouter, type Router } from 'express';
import { COOKIE_NAME } from '../config/constants.js';
import { env } from '../config/env.js';
import { requireSession } from '../middleware/requireSession.js';

/** Dev/E2E-only helpers — disabled unless E2E_TEST_MODE=true. */
export function createE2eRouter(auth: AuthService, sessions: SessionService): Router {
  const router = createRouter();

  router.use((_req, res, next) => {
    if (!env.E2E_TEST_MODE) {
      res.status(404).json({ error: 'not_found' });
      return;
    }
    next();
  });

  router.post('/expire-session', requireSession(sessions), async (req, res, next) => {
    try {
      const sessionId = req.sessionId!;
      await auth.destroySession(sessionId);
      res.clearCookie(COOKIE_NAME, { path: '/' });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
