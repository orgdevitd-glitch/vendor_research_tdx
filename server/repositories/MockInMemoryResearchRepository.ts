import { v4 as uuidv4 } from 'uuid';
import type { CreateResearchInput, ResearchResult, ResearchStage } from '../../shared/types/index.js';
import type { ResearchStatus } from '../../shared/schemas/research.js';
import type { CheckpointState, ResearchRecord, ResearchRepository } from './ResearchRepository.js';

function todayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export class MockInMemoryResearchRepository implements ResearchRepository {
  private readonly byId = new Map<string, ResearchRecord>();
  private readonly events: Array<{ researchId: string; event: string; payload?: unknown; at: string }> = [];
  private readonly sequences = new Map<string, number>();

  async create(
    input: CreateResearchInput & {
      sessionId: string;
      id: string;
      displayId: string;
      publicToken: string;
    },
  ): Promise<ResearchRecord> {
    const now = new Date().toISOString();
    const record: ResearchRecord = {
      id: input.id,
      displayId: input.displayId,
      publicToken: input.publicToken,
      sessionId: input.sessionId,
      idempotencyKey: input.idempotencyKey,
      status: 'queued',
      stage: 'request_received',
      vendorName: input.vendorName,
      officialWebsite: input.officialWebsite,
      country: input.country,
      analysisRegion: input.analysisRegion,
      categories: input.categories,
      knownBrands: input.knownBrands,
      knownCompetitors: input.knownCompetitors,
      prioritySources: input.prioritySources,
      researchGoal: input.researchGoal || undefined,
      additionalContext: input.additionalContext || undefined,
      initiatorName: input.initiatorName,
      initiatorEmail: input.initiatorEmail,
      depth: input.depth,
      result: null,
      failureReason: null,
      checkpoints: { attempt: 0 },
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };
    this.byId.set(record.id, record);
    await this.appendEvent(record.id, 'created');
    return structuredClone(record);
  }

  async findById(id: string): Promise<ResearchRecord | null> {
    const r = this.byId.get(id);
    return r ? structuredClone(r) : null;
  }

  async findByPublicToken(token: string): Promise<ResearchRecord | null> {
    for (const r of this.byId.values()) {
      if (r.publicToken === token) return structuredClone(r);
    }
    return null;
  }

  async findByIdempotencyKey(sessionId: string, key: string): Promise<ResearchRecord | null> {
    for (const r of this.byId.values()) {
      if (r.sessionId === sessionId && r.idempotencyKey === key) return structuredClone(r);
    }
    return null;
  }

  async listBySession(sessionId: string): Promise<ResearchRecord[]> {
    return [...this.byId.values()]
      .filter((r) => r.sessionId === sessionId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((r) => structuredClone(r));
  }

  async countActiveBySession(sessionId: string): Promise<number> {
    return [...this.byId.values()].filter(
      (r) => r.sessionId === sessionId && (r.status === 'queued' || r.status === 'processing'),
    ).length;
  }

  async nextDisplaySequence(date: Date): Promise<number> {
    const key = todayKey(date);
    const next = (this.sequences.get(key) ?? 0) + 1;
    this.sequences.set(key, next);
    return next;
  }

  async updateStatus(
    id: string,
    status: ResearchStatus,
    stage: ResearchStage,
    extra?: Partial<ResearchRecord>,
  ): Promise<ResearchRecord> {
    const r = this.byId.get(id);
    if (!r) throw new Error(`Research ${id} not found`);
    Object.assign(r, extra ?? {}, {
      status,
      stage,
      updatedAt: new Date().toISOString(),
    });
    if (status === 'completed' || status === 'failed' || status === 'review_required') {
      r.completedAt = r.completedAt ?? new Date().toISOString();
    }
    this.byId.set(id, r);
    await this.appendEvent(id, 'status_updated', { status, stage });
    return structuredClone(r);
  }

  async updateCheckpoints(id: string, checkpoints: CheckpointState): Promise<ResearchRecord> {
    const r = this.byId.get(id);
    if (!r) throw new Error(`Research ${id} not found`);
    r.checkpoints = { ...r.checkpoints, ...checkpoints };
    r.updatedAt = new Date().toISOString();
    this.byId.set(id, r);
    return structuredClone(r);
  }

  async saveResult(id: string, result: ResearchResult, status: ResearchStatus): Promise<ResearchRecord> {
    const r = this.byId.get(id);
    if (!r) throw new Error(`Research ${id} not found`);
    r.result = result;
    r.status = status;
    r.stage = status === 'completed' ? 'completed' : r.stage;
    r.updatedAt = new Date().toISOString();
    r.completedAt = new Date().toISOString();
    this.byId.set(id, r);
    await this.appendEvent(id, 'result_saved', { status });
    return structuredClone(r);
  }

  async appendEvent(researchId: string, event: string, payload?: unknown): Promise<void> {
    this.events.push({ researchId, event, payload, at: new Date().toISOString() });
  }

  /** Test helper */
  seed(record: ResearchRecord): void {
    this.byId.set(record.id, record);
  }

  clear(): void {
    this.byId.clear();
    this.events.length = 0;
    this.sequences.clear();
  }

  getEvents() {
    return [...this.events];
  }

  /** unused but keeps uuid import for potential test seeds */
  static newId(): string {
    return uuidv4();
  }
}
