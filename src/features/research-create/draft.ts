import { v4 as uuidv4 } from 'uuid';
import type { CreateResearchInput } from '@shared/types';
import {
  type ResearchFormStep,
  indexFromStep,
  stepFromIndex,
  parseFormStep,
} from '@/navigation/route-config';

const DRAFT_KEY = 'vendor-scope:research-draft';

export type ResearchDraft = {
  step: ResearchFormStep;
  /** @deprecated numeric mirror for older drafts */
  stepIndex?: number;
  idempotencyKey: string;
  updatedAt?: string;
  values: Partial<CreateResearchInput> & {
    vendorName: string;
    country: string;
    analysisRegion: string;
    categories: string[];
    knownBrands: string[];
    knownCompetitors: string[];
    prioritySources: string[];
    researchGoal: string;
    additionalContext: string;
    initiatorName: string;
    initiatorEmail: string;
    officialWebsite: string;
    depth: 'standard';
  };
};

export function createEmptyDraft(): ResearchDraft {
  return {
    step: 'vendor',
    idempotencyKey: uuidv4(),
    updatedAt: new Date().toISOString(),
    values: {
      vendorName: '',
      officialWebsite: '',
      country: 'Россия',
      analysisRegion: 'Россия',
      categories: [],
      knownBrands: [],
      knownCompetitors: [],
      prioritySources: [],
      researchGoal: '',
      additionalContext: '',
      initiatorName: '',
      initiatorEmail: '',
      depth: 'standard',
    },
  };
}

function normalizeStep(draft: Partial<ResearchDraft> & { step?: unknown }): ResearchFormStep {
  if (typeof draft.step === 'string') return parseFormStep(draft.step);
  if (typeof draft.stepIndex === 'number') return stepFromIndex(draft.stepIndex);
  if (typeof draft.step === 'number') {
    return stepFromIndex(draft.step);
  }
  return 'vendor';
}

export function loadDraft(): ResearchDraft {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return createEmptyDraft();
    const parsed = JSON.parse(raw) as ResearchDraft;
    if (!parsed?.idempotencyKey || !parsed.values) return createEmptyDraft();
    const step = normalizeStep(parsed);
    return {
      ...createEmptyDraft(),
      ...parsed,
      step,
      values: { ...createEmptyDraft().values, ...parsed.values, depth: 'standard' },
    };
  } catch {
    return createEmptyDraft();
  }
}

export function saveDraft(draft: ResearchDraft): void {
  sessionStorage.setItem(
    DRAFT_KEY,
    JSON.stringify({
      ...draft,
      stepIndex: indexFromStep(draft.step),
      updatedAt: new Date().toISOString(),
    }),
  );
}

export function clearDraft(): void {
  sessionStorage.removeItem(DRAFT_KEY);
}

export function draftHasContent(draft: ResearchDraft): boolean {
  const v = draft.values;
  return Boolean(
    v.vendorName.trim() ||
      v.officialWebsite.trim() ||
      v.categories.length ||
      v.knownBrands.length ||
      v.knownCompetitors.length ||
      v.prioritySources.length ||
      v.researchGoal.trim() ||
      v.additionalContext.trim() ||
      v.initiatorName.trim() ||
      v.initiatorEmail.trim(),
  );
}
