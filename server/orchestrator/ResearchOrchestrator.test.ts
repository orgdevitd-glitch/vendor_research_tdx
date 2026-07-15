import { describe, expect, it, beforeEach } from 'vitest';
import { MockInMemoryResearchRepository } from '../repositories/MockInMemoryResearchRepository.js';
import type { TaskQueue, ProcessResearchTask } from '../queue/TaskQueue.js';
import { ResearchOrchestrator } from './ResearchOrchestrator.js';
import { ResearchPipeline } from './ResearchPipeline.js';
import { MockSearchProvider } from '../search/MockSearchProvider.js';
import { MockAnalysisProvider } from '../analysis/MockAnalysisProvider.js';
import { MockReportStorage } from '../reports/MockReportStorage.js';
import { ConsoleNotificationService } from '../notifications/ConsoleNotificationService.js';

class NoopQueue implements TaskQueue {
  readonly tasks: ProcessResearchTask[] = [];
  async enqueueProcessResearch(task: ProcessResearchTask): Promise<void> {
    this.tasks.push(task);
  }
}

describe('ResearchOrchestrator idempotency & limits', () => {
  let repo: MockInMemoryResearchRepository;
  let orchestrator: ResearchOrchestrator;
  let queue: NoopQueue;
  let notifications: ConsoleNotificationService;

  beforeEach(() => {
    repo = new MockInMemoryResearchRepository();
    notifications = new ConsoleNotificationService();
    queue = new NoopQueue();
    const pipeline = new ResearchPipeline({
      repository: repo,
      searchProvider: new MockSearchProvider(),
      analysisProvider: new MockAnalysisProvider(),
      reportStorage: new MockReportStorage(),
      notifications,
    });
    orchestrator = new ResearchOrchestrator(repo, queue, pipeline);
  });

  it('returns same research for duplicate idempotency key', async () => {
    const key = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
    const payload = {
      vendorName: 'Vendor A',
      country: 'Россия',
      analysisRegion: 'Россия',
      categories: ['IT'],
      knownBrands: [] as string[],
      knownCompetitors: [] as string[],
      prioritySources: [] as string[],
      researchGoal: '',
      additionalContext: '',
      initiatorName: 'Иван',
      initiatorEmail: 'ivan@example.com',
      depth: 'standard' as const,
      idempotencyKey: key,
    };
    const a = await orchestrator.createResearch('session-1', payload);
    const b = await orchestrator.createResearch('session-1', payload);
    expect(a.id).toBe(b.id);
    expect(a.displayId).toBe(b.displayId);
    expect(queue.tasks.length).toBe(1);
  });

  it('enforces max 2 active researches per session', async () => {
    const make = (n: number) =>
      orchestrator.createResearch('session-limit', {
        vendorName: `Vendor ${n}`,
        country: 'Россия',
        analysisRegion: 'Россия',
        categories: ['IT'],
        knownBrands: [],
        knownCompetitors: [],
        prioritySources: [],
        researchGoal: '',
        additionalContext: '',
        initiatorName: 'Иван',
        initiatorEmail: 'ivan@example.com',
        depth: 'standard',
        idempotencyKey: `${n}1111111-1111-1111-1111-11111111111${n}`,
      });

    await make(1);
    await make(2);
    await expect(make(3)).rejects.toMatchObject({ code: 'ACTIVE_LIMIT' });
  });

  it('skips duplicate concurrent process', async () => {
    const created = await orchestrator.createResearch('session-dup', {
      vendorName: 'Dup Vendor',
      country: 'Россия',
      analysisRegion: 'Россия',
      categories: ['IT'],
      knownBrands: [],
      knownCompetitors: [],
      prioritySources: [],
      researchGoal: '',
      additionalContext: '',
      initiatorName: 'Иван',
      initiatorEmail: 'ivan@example.com',
      depth: 'standard',
      idempotencyKey: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    });

    await Promise.all([
      orchestrator.processResearch(created.id, 0),
      orchestrator.processResearch(created.id, 0),
    ]);

    const record = await repo.findById(created.id);
    expect(record?.status === 'completed' || record?.status === 'review_required').toBe(true);
    expect(notifications.sent.length).toBe(1);
  });
});
