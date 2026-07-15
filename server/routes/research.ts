import type { Router } from 'express';
import { Router as createRouter } from 'express';
import { CreateResearchSchema } from '../../shared/schemas/research.js';
import type { SessionService } from '../auth/SessionService.js';
import type { ResearchOrchestrator } from '../orchestrator/ResearchOrchestrator.js';
import { requireSession } from '../middleware/requireSession.js';
import { validateRequest } from '../middleware/validateRequest.js';

export function createResearchRouter(
  sessions: SessionService,
  orchestrator: ResearchOrchestrator,
): Router {
  const router = createRouter();
  const auth = requireSession(sessions);

  router.post('/', auth, validateRequest(CreateResearchSchema), async (req, res, next) => {
    try {
      const view = await orchestrator.createResearch(req.sessionId!, req.body);
      res.status(201).json(view);
    } catch (err) {
      next(err);
    }
  });

  router.get('/', auth, async (req, res, next) => {
    try {
      const list = await orchestrator.listSession(req.sessionId!);
      res.json({ items: list });
    } catch (err) {
      next(err);
    }
  });

  router.get('/result/:publicToken', auth, async (req, res, next) => {
    try {
      const publicToken = String(req.params.publicToken);
      const view = await orchestrator.getByPublicToken(publicToken);
      res.json(view);
    } catch (err) {
      next(err);
    }
  });

  router.post('/result/:publicToken/retry', auth, async (req, res, next) => {
    try {
      const publicToken = String(req.params.publicToken);
      const view = await orchestrator.retry(publicToken);
      res.json(view);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
