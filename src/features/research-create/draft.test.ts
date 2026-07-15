import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearDraft,
  createEmptyDraft,
  draftHasContent,
  loadDraft,
  saveDraft,
} from '@/features/research-create/draft';

describe('research draft', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('round-trips step as named form step', () => {
    const draft = createEmptyDraft();
    draft.step = 'scope';
    draft.values.vendorName = 'Test Co';
    saveDraft(draft);
    const loaded = loadDraft();
    expect(loaded.step).toBe('scope');
    expect(loaded.values.vendorName).toBe('Test Co');
  });

  it('detects content', () => {
    const empty = createEmptyDraft();
    expect(draftHasContent(empty)).toBe(false);
    empty.values.categories = ['Химия'];
    expect(draftHasContent(empty)).toBe(true);
  });

  it('clears draft', () => {
    const draft = createEmptyDraft();
    draft.values.vendorName = 'X';
    saveDraft(draft);
    clearDraft();
    expect(loadDraft().values.vendorName).toBe('');
  });
});
