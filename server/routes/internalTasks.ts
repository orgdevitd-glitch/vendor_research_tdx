import type { Router } from 'express';
import { Router as createRouter } from 'express';
import { z } from 'zod';
import type { ResearchOrchestrator } from '../orchestrator/ResearchOrchestrator.js';
import { requireInternalSecret } from '../middleware/requireInternalSecret.js';
import { validateRequest } from '../middleware/validateRequest.js';

const ProcessBodySchema = z.object({
  attempt: z.number().int().min(0).optional().default(0),
});

export function createInternalTasksRouter(orchestrator: ResearchOrchestrator): Router {
  const router = createRouter();

  router.post(
    '/research/:id/process',
    requireInternalSecret,
    validateRequest(ProcessBodySchema),
    async (req, res, next) => {
      try {
        const attempt = (req.body as { attempt?: number }).attempt ?? 0;
        // Respond quickly; processing continues (for LocalTaskQueue with handler this is sync await)
        res.status(202).json({ accepted: true, researchId: req.params.id });
        // Process after response in microtask when possible — but ensure completion for mock reliability
        void orchestrator.processResearch(String(req.params.id), attempt);
      } catch (err) {
        next(err);
      }
    },
  );

  return router;
}
