import type {
  CreateResearchInput,
  ResearchDepth,
  ResearchResult,
  ResearchStage,
  StatusLabelKey,
  StageLabelKey,
} from '../../shared/types/index.js';
import type { ResearchStatus } from '../../shared/schemas/research.js';

export interface CheckpointState {
  searchPrepared?: boolean;
  searching?: boolean;
  sourcesNormalized?: boolean;
  analyzing?: boolean;
  validating?: boolean;
  storingArtifacts?: boolean;
  generatingReport?: boolean;
  writingResult?: boolean;
  notifying?: boolean;
  searchArtifact?: unknown;
  analysisArtifact?: unknown;
  normalizedSources?: unknown;
  reportDocId?: string;
  reportConfirmed?: boolean;
  attempt?: number;
  lastError?: string;
}

export interface ResearchRecord {
  id: string;
  displayId: string;
  publicToken: string;
  sessionId: string;
  idempotencyKey: string;
  status: ResearchStatus;
  stage: ResearchStage;
  vendorName: string;
  officialWebsite?: string;
  country: string;
  analysisRegion: string;
  categories: string[];
  knownBrands: string[];
  knownCompetitors: string[];
  prioritySources: string[];
  researchGoal?: string;
  additionalContext?: string;
  initiatorName: string;
  initiatorEmail: string;
  depth: ResearchDepth;
  result: ResearchResult | null;
  failureReason: string | null;
  checkpoints: CheckpointState;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface ResearchRepository {
  create(input: CreateResearchInput & { sessionId: string; id: string; displayId: string; publicToken: string }): Promise<ResearchRecord>;
  findById(id: string): Promise<ResearchRecord | null>;
  findByPublicToken(token: string): Promise<ResearchRecord | null>;
  findByIdempotencyKey(sessionId: string, key: string): Promise<ResearchRecord | null>;
  listBySession(sessionId: string): Promise<ResearchRecord[]>;
  countActiveBySession(sessionId: string): Promise<number>;
  nextDisplaySequence(date: Date): Promise<number>;
  updateStatus(id: string, status: ResearchStatus, stage: ResearchStage, extra?: Partial<ResearchRecord>): Promise<ResearchRecord>;
  updateCheckpoints(id: string, checkpoints: CheckpointState): Promise<ResearchRecord>;
  saveResult(id: string, result: ResearchResult, status: ResearchStatus): Promise<ResearchRecord>;
  appendEvent(researchId: string, event: string, payload?: unknown): Promise<void>;
}

export type { StatusLabelKey, StageLabelKey };
