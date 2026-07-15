import { AccessCodeAuthService } from './auth/AccessCodeAuthService.js';
import { SessionService } from './auth/SessionService.js';
import { InMemorySessionStore } from './auth/session-store/InMemorySessionStore.js';
import { MockAnalysisProvider } from './analysis/MockAnalysisProvider.js';
import { OpenAIAnalysisProvider } from './analysis/OpenAIAnalysisProvider.js';
import { isMockMode, env } from './config/env.js';
import { ConsoleNotificationService } from './notifications/ConsoleNotificationService.js';
import { GmailNotificationService } from './notifications/GmailNotificationService.js';
import { ResearchOrchestrator } from './orchestrator/ResearchOrchestrator.js';
import { ResearchPipeline } from './orchestrator/ResearchPipeline.js';
import { CloudTasksQueue } from './queue/CloudTasksQueue.js';
import { LocalTaskQueue } from './queue/LocalTaskQueue.js';
import type { TaskQueue } from './queue/TaskQueue.js';
import { MockInMemoryResearchRepository } from './repositories/MockInMemoryResearchRepository.js';
import { GoogleSheetsResearchRepository } from './repositories/GoogleSheetsResearchRepository.js';
import type { ResearchRepository } from './repositories/ResearchRepository.js';
import { MockReportStorage } from './reports/MockReportStorage.js';
import { GoogleDriveReportStorage } from './reports/GoogleDriveReportStorage.js';
import type { ReportStorage } from './reports/ReportStorage.js';
import { MockSearchProvider } from './search/MockSearchProvider.js';
import { PerplexitySearchProvider } from './search/PerplexitySearchProvider.js';
import type { SearchProvider } from './search/SearchProvider.js';
import type { AnalysisProvider } from './analysis/AnalysisProvider.js';
import type { NotificationService } from './notifications/NotificationService.js';
import type { AuthService } from './auth/AuthService.js';
import { logger } from './monitoring/logger.js';

export interface AppContainer {
  auth: AuthService;
  sessions: SessionService;
  repository: ResearchRepository;
  queue: TaskQueue;
  localQueue: LocalTaskQueue | null;
  orchestrator: ResearchOrchestrator;
  notifications: NotificationService;
  reportStorage: ReportStorage;
}

export function createContainer(): AppContainer {
  const sessionStore = new InMemorySessionStore();
  const sessions = new SessionService(sessionStore);
  const auth = new AccessCodeAuthService(sessions);

  const repository: ResearchRepository = isMockMode
    ? new MockInMemoryResearchRepository()
    : new GoogleSheetsResearchRepository();

  const searchProvider: SearchProvider = isMockMode
    ? new MockSearchProvider()
    : new PerplexitySearchProvider();

  const analysisProvider: AnalysisProvider = isMockMode
    ? new MockAnalysisProvider()
    : new OpenAIAnalysisProvider();

  const reportStorage: ReportStorage = isMockMode
    ? new MockReportStorage()
    : new GoogleDriveReportStorage();

  const notifications: NotificationService = isMockMode
    ? new ConsoleNotificationService()
    : env.ADMIN_NOTIFICATION_EMAIL
      ? new GmailNotificationService()
      : new ConsoleNotificationService();

  let localQueue: LocalTaskQueue | null = null;
  let queue: TaskQueue;
  if (env.TASK_QUEUE_PROVIDER === 'cloud_tasks' && !isMockMode) {
    queue = new CloudTasksQueue();
  } else {
    localQueue = new LocalTaskQueue();
    queue = localQueue;
  }

  const pipeline = new ResearchPipeline({
    repository,
    searchProvider,
    analysisProvider,
    reportStorage,
    notifications,
  });

  const orchestrator = new ResearchOrchestrator(repository, queue, pipeline);

  if (localQueue) {
    localQueue.setHandler(async (task) => {
      await orchestrator.processResearch(task.researchId, task.attempt ?? 0);
    });
  }

  logger.info(
    {
      mock: isMockMode,
      queue: env.TASK_QUEUE_PROVIDER,
    },
    'App container ready',
  );

  return {
    auth,
    sessions,
    repository,
    queue,
    localQueue,
    orchestrator,
    notifications,
    reportStorage,
  };
}
