import { describe, expect, it, beforeEach } from 'vitest';
import { MockInMemoryResearchRepository } from '../repositories/MockInMemoryResearchRepository.js';
import { MockSearchProvider } from '../search/MockSearchProvider.js';
import { MockAnalysisProvider } from '../analysis/MockAnalysisProvider.js';
import { MockReportStorage } from '../reports/MockReportStorage.js';
import { ConsoleNotificationService } from '../notifications/ConsoleNotificationService.js';
import { ResearchPipeline } from '../orchestrator/ResearchPipeline.js';
import { ResearchRetryPolicy } from '../orchestrator/ResearchRetryPolicy.js';
import { ResearchStageManager } from '../orchestrator/ResearchStageManager.js';
import { AppError } from '../lib/AppError.js';
import { RESEARCH_STATUS_LABELS } from '../../shared/types/research-status.js';

describe('ResearchRetryPolicy', () => {
  const policy = new ResearchRetryPolicy();

  it('retries unknown errors up to 3 attempts', () => {
    expect(policy.shouldRetry(new Error('boom'), 1)).toBe(true);
    expect(policy.shouldRetry(new Error('boom'), 3)).toBe(true);
    expect(policy.shouldRetry(new Error('boom'), 4)).toBe(false);
  });

  it('does not retry validation errors', () => {
    expect(
      policy.shouldRetry(new AppError('ANALYSIS_VALIDATION_FAILED', 'bad', 422, { retryable: false }), 1),
    ).toBe(false);
  });

  it('uses backoff delays', () => {
    expect(policy.delayForAttempt(1)).toBe(30_000);
    expect(policy.delayForAttempt(2)).toBe(120_000);
    expect(policy.delayForAttempt(3)).toBe(600_000);
  });
});

describe('status mapping', () => {
  it('has Russian labels', () => {
    expect(RESEARCH_STATUS_LABELS.completed).toBe('Завершено');
    expect(RESEARCH_STATUS_LABELS.queued).toBe('В очереди');
  });
});

describe('ResearchStageManager', () => {
  it('finds next pending stage from checkpoints', () => {
    const m = new ResearchStageManager();
    expect(m.nextPendingStage({})).toBe('search_prepared');
    expect(m.nextPendingStage({ searchPrepared: true })).toBe('searching');
    expect(
      m.nextPendingStage({
        searchPrepared: true,
        searching: true,
        sourcesNormalized: true,
        analyzing: true,
        validating: true,
        storingArtifacts: true,
        generatingReport: true,
        writingResult: true,
        notifying: true,
      }),
    ).toBeNull();
  });
});

describe('ResearchPipeline mock E2E', () => {
  let repo: MockInMemoryResearchRepository;
  let notifications: ConsoleNotificationService;
  let reports: MockReportStorage;
  let pipeline: ResearchPipeline;

  beforeEach(() => {
    repo = new MockInMemoryResearchRepository();
    notifications = new ConsoleNotificationService();
    reports = new MockReportStorage();
    pipeline = new ResearchPipeline({
      repository: repo,
      searchProvider: new MockSearchProvider(),
      analysisProvider: new MockAnalysisProvider(),
      reportStorage: reports,
      notifications,
    });
  });

  it('completes happy path and notifies once', async () => {
    const created = await repo.create({
      id: 'r1',
      displayId: 'VENDOR-20260714-0001',
      publicToken: 'public-token-with-enough-entropy-0123456789',
      sessionId: 's1',
      idempotencyKey: '11111111-1111-1111-1111-111111111111',
      vendorName: 'Happy Vendor',
      country: 'Россия',
      analysisRegion: 'Россия',
      categories: ['IT'],
      knownBrands: [],
      knownCompetitors: [],
      prioritySources: [],
      initiatorName: 'Иван',
      initiatorEmail: 'ivan@example.com',
      depth: 'standard',
    });

    const done = await pipeline.run(created.id);
    expect(done.status).toBe('completed');
    expect(done.result?.executiveSummary).toBeTruthy();
    expect(notifications.sent.length).toBe(1);
    expect(reports.artifacts.length).toBeGreaterThanOrEqual(3);

    // idempotent re-run should not double-notify
    await pipeline.run(created.id);
    expect(notifications.sent.length).toBe(1);
  });

  it('marks review_required for review fixture vendor', async () => {
    const created = await repo.create({
      id: 'r2',
      displayId: 'VENDOR-20260714-0002',
      publicToken: 'public-token-with-enough-entropy-abcdef012345',
      sessionId: 's1',
      idempotencyKey: '22222222-2222-2222-2222-222222222222',
      vendorName: 'Review Vendor',
      country: 'Россия',
      analysisRegion: 'Россия',
      categories: ['IT'],
      knownBrands: [],
      knownCompetitors: [],
      prioritySources: [],
      initiatorName: 'Иван',
      initiatorEmail: 'ivan@example.com',
      depth: 'standard',
    });
    const done = await pipeline.run(created.id);
    expect(done.status).toBe('review_required');
  });

  it('skips completed early stages on resume after late failure checkpoint', async () => {
    const created = await repo.create({
      id: 'r3',
      displayId: 'VENDOR-20260714-0003',
      publicToken: 'public-token-with-enough-entropy-late-stage-01',
      sessionId: 's1',
      idempotencyKey: '33333333-3333-3333-3333-333333333333',
      vendorName: 'Late Vendor',
      country: 'Россия',
      analysisRegion: 'Россия',
      categories: ['IT'],
      knownBrands: [],
      knownCompetitors: [],
      prioritySources: [],
      initiatorName: 'Иван',
      initiatorEmail: 'ivan@example.com',
      depth: 'standard',
    });

    // Pretend early stages already done
    await repo.updateCheckpoints(created.id, {
      searchPrepared: true,
      searching: true,
      sourcesNormalized: true,
      analyzing: true,
      validating: true,
      analysisArtifact: {
        executiveSummary: 'precomputed',
        recommendation: 'go',
        confidence: 4,
        strengths: ['a'],
        risks: ['b'],
        missingInfo: [],
        scores: {
          reliability: 4,
          marketPresence: 4,
          productFit: 4,
          financialSignals: 3,
          riskFlags: 2,
        },
        reportConfirmed: true,
      },
      normalizedSources: [],
      searchArtifact: { queries: [], searchResults: [] },
    });

    const done = await pipeline.run(created.id);
    expect(done.status).toBe('completed');
    expect(done.result?.executiveSummary).toBe('precomputed');
  });
});
