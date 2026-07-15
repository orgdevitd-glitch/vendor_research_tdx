import type { Router } from 'express';
import { Router as createRouter } from 'express';
import { env, isMockMode } from '../config/env.js';
import { getMetrics } from '../monitoring/metrics.js';

export function createHealthRouter(): Router {
  const router = createRouter();

  router.get('/', (_req, res) => {
    res.json({
      status: 'ok',
      app: env.APP_NAME,
      mock: isMockMode,
      timestamp: new Date().toISOString(),
      metrics: getMetrics(),
    });
  });

  return router;
}
