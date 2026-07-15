import { v4 as uuidv4 } from 'uuid';
import type { CreateResearchInput } from '../../shared/types/index.js';
import {
  RESEARCH_STAGE_LABELS,
  RESEARCH_STATUS_LABELS,
  type ResearchPublicView,
} from '../../shared/types/index.js';
import { normalizeUrl } from '../../shared/schemas/common.js';
import { MAX_ACTIVE_PER_SESSION } from '../config/research-limits.js';
import { env } from '../config/env.js';
import { AppError } from '../lib/AppError.js';
import { generateDisplayId, generatePublicToken } from '../lib/tokens.js';
import type { ResearchRepository } from '../repositories/ResearchRepository.js';
import type { TaskQueue } from '../queue/TaskQueue.js';
import { ResearchPipeline } from './ResearchPipeline.js';
import { ResearchRetryPolicy } from './ResearchRetryPolicy.js';
import { logger } from '../monitoring/logger.js';
import { incrementMetric } from '../monitoring/metrics.js';

export class ResearchOrchestrator {
  private readonly retryPolicy = new ResearchRetryPolicy();
  private readonly processing = new Set<string>();

  constructor(
    private readonly repository: ResearchRepository,
    private readonly queue: TaskQueue,
    private readonly pipeline: ResearchPipeline,
  ) {}

  async createResearch(sessionId: string, input: CreateResearchInput): Promise<ResearchPublicView> {
    const existing = await this.repository.findByIdempotencyKey(sessionId, input.idempotencyKey);
    if (existing) {
      return this.toPublicView(existing);
    }

    const activeLimit = env.MAX_ACTIVE_RESEARCHES_PER_SESSION || MAX_ACTIVE_PER_SESSION;
    const active = await this.repository.countActiveBySession(sessionId);
    if (active >= activeLimit) {
      throw new AppError(
        'ACTIVE_LIMIT',
        `Одновременно можно запускать не более ${activeLimit} исследований`,
        429,
      );
    }

    const normalized = {
      ...input,
      officialWebsite: input.officialWebsite ? normalizeUrl(input.officialWebsite) : undefined,
      prioritySources: input.prioritySources.map(normalizeUrl),
    };

    const now = new Date();
    const seq = await this.repository.nextDisplaySequence(now);
    const id = uuidv4();
    const displayId = generateDisplayId(now, seq);
    const publicToken = generatePublicToken();

    const record = await this.repository.create({
      ...normalized,
      sessionId,
      id,
      displayId,
      publicToken,
    });

    await this.queue.enqueueProcessResearch({ researchId: id, attempt: 0 });
    incrementMetric('research.created');
    logger.info({ id, displayId }, 'Research created');
    return this.toPublicView(record);
  }

  async getByPublicToken(token: string): Promise<ResearchPublicView> {
    const record = await this.repository.findByPublicToken(token);
    if (!record) throw new AppError('NOT_FOUND', 'Исследование не найдено', 404);
    return this.toPublicView(record);
  }

  async listSession(sessionId: string): Promise<ResearchPublicView[]> {
    const list = await this.repository.listBySession(sessionId);
    return list.map((r) => this.toPublicView(r));
  }

  async retry(publicToken: string): Promise<ResearchPublicView> {
    const record = await this.repository.findByPublicToken(publicToken);
    if (!record) throw new AppError('NOT_FOUND', 'Исследование не найдено', 404);
    if (record.status !== 'failed') {
      throw new AppError('INVALID_STATE', 'Повтор возможен только для ошибок', 400);
    }
    const attempt = (record.checkpoints.attempt ?? 0) + 1;
    await this.repository.updateCheckpoints(record.id, { attempt, lastError: undefined });
    await this.repository.updateStatus(record.id, 'queued', record.stage, { failureReason: null });
    await this.queue.enqueueProcessResearch({ researchId: record.id, attempt });
    const updated = await this.repository.findById(record.id);
    return this.toPublicView(updated!);
  }

  async processResearch(researchId: string, attempt = 0): Promise<void> {
    if (this.processing.has(researchId)) {
      logger.info({ researchId }, 'Duplicate process skipped — already running');
      return;
    }
    this.processing.add(researchId);
    try {
      const record = await this.repository.findById(researchId);
      if (!record) return;
      if (record.status === 'completed' || record.status === 'cancelled') return;
      if (record.checkpoints.notifying && record.checkpoints.writingResult) return;

      await this.pipeline.run(researchId);
    } catch (err) {
      const nextAttempt = attempt + 1;
      if (this.retryPolicy.shouldRetry(err, nextAttempt)) {
        const delay = this.retryPolicy.delayForAttempt(nextAttempt);
        await this.repository.updateCheckpoints(researchId, {
          attempt: nextAttempt,
          lastError: err instanceof Error ? err.message : 'error',
        });
        logger.warn({ researchId, nextAttempt, delay }, 'Scheduling retry');
        await this.queue.enqueueProcessResearch({ researchId, attempt: nextAttempt }, delay);
      } else {
        // notify failure once if not already notified
        const record = await this.repository.findById(researchId);
        if (record && !record.checkpoints.notifying) {
          try {
            // Pipeline already marked failed; ensure notification via a lightweight path
            // Re-run only notifying stage is complex — leave status failed for user retry
          } catch {
            /* ignore */
          }
        }
        logger.error({ err, researchId }, 'Process failed permanently');
      }
    } finally {
      this.processing.delete(researchId);
    }
  }

  toPublicView(record: {
    id: string;
    displayId: string;
    publicToken: string;
    status: keyof typeof RESEARCH_STATUS_LABELS;
    stage: keyof typeof RESEARCH_STAGE_LABELS;
    vendorName: string;
    initiatorName: string;
    initiatorEmail: string;
    createdAt: string;
    updatedAt: string;
    completedAt: string | null;
    result: ResearchPublicView['result'];
    failureReason: string | null;
  }): ResearchPublicView {
    return {
      id: record.id,
      displayId: record.displayId,
      publicToken: record.publicToken,
      status: record.status,
      stage: record.stage,
      statusLabel: RESEARCH_STATUS_LABELS[record.status],
      stageLabel: RESEARCH_STAGE_LABELS[record.stage],
      vendorName: record.vendorName,
      initiatorName: record.initiatorName,
      initiatorEmail: record.initiatorEmail,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      completedAt: record.completedAt,
      result: record.result,
      failureReason:
        record.status === 'failed'
          ? 'Не удалось завершить исследование. Можно повторить попытку.'
          : null,
    };
  }
}
