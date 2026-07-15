import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { env, isProduction } from './config/env.js';
import { createContainer } from './createContainer.js';
import { requestId } from './middleware/requestId.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createAuthRouter } from './routes/auth.js';
import { createResearchRouter } from './routes/research.js';
import { createInternalTasksRouter } from './routes/internalTasks.js';
import { createHealthRouter } from './routes/health.js';
import { createE2eRouter } from './routes/e2e.js';
import { logger } from './monitoring/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const container = createContainer();
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(
    cors({
      origin: env.APP_URL,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser(env.SESSION_SECRET));
  app.use(requestId);

  app.use('/api/health', createHealthRouter());
  app.use('/api/auth', createAuthRouter(container.auth, container.sessions));
  app.use('/api/research', createResearchRouter(container.sessions, container.orchestrator));
  app.use('/api/internal', createInternalTasksRouter(container.orchestrator));
  app.use('/api/e2e', createE2eRouter(container.auth, container.sessions));

  // Serve SPA in production
  const clientDir = path.resolve(__dirname, '../client');
  app.use(express.static(clientDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(clientDir, 'index.html'), (err) => {
      if (err) next();
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return { app, container };
}

const isMain =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isMain || process.env.VS_FORCE_LISTEN === '1') {
  const { app } = createApp();
  const port = env.PORT;
  app.listen(port, '0.0.0.0', () => {
    logger.info({ port, mock: env.MOCK_RESEARCH_API, env: env.NODE_ENV }, 'Vendor Scope listening');
    if (!env.APP_ACCESS_CODE_HASH && !isProduction) {
      logger.warn('APP_ACCESS_CODE_HASH is empty — run: npm run auth:hash -- <code>');
    }
  });
}
