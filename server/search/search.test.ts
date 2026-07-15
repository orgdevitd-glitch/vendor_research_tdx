import { describe, expect, it } from 'vitest';
import { SearchQueryBuilder } from './SearchQueryBuilder.js';
import { SourceDeduplicator } from './SourceDeduplicator.js';
import { SourceClassifier } from './SourceClassifier.js';
import { SourceNormalizer } from './SourceNormalizer.js';
import type { ResearchRecord } from '../repositories/ResearchRepository.js';

function baseRecord(over: Partial<ResearchRecord> = {}): ResearchRecord {
  return {
    id: '1',
    displayId: 'VENDOR-20260714-0001',
    publicToken: 'tok',
    sessionId: 's',
    idempotencyKey: 'k',
    status: 'queued',
    stage: 'request_received',
    vendorName: 'ТестВендор',
    country: 'Россия',
    analysisRegion: 'Россия',
    categories: ['ПО', 'Облако'],
    knownBrands: ['BrandA'],
    knownCompetitors: ['CompB'],
    prioritySources: ['https://priority.example'],
    initiatorName: 'A',
    initiatorEmail: 'a@b.c',
    depth: 'standard',
    result: null,
    failureReason: null,
    checkpoints: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    completedAt: null,
    ...over,
  };
}

describe('SearchQueryBuilder', () => {
  it('builds 6-10 search-relevant queries without dumping full context', () => {
    const q = new SearchQueryBuilder().build(
      baseRecord({ additionalContext: 'SECRET_CONTEXT_SHOULD_NOT_APPEAR_IN_ALL' }),
    );
    expect(q.length).toBeGreaterThanOrEqual(6);
    expect(q.length).toBeLessThanOrEqual(10);
    const joined = q.map((x) => x.query).join(' ');
    expect(joined).toContain('ТестВендор');
    // additionalContext must not be blindly appended to every query
    const withSecret = q.filter((x) => x.query.includes('SECRET_CONTEXT'));
    expect(withSecret.length).toBe(0);
  });
});

describe('source pipeline', () => {
  it('normalizes, classifies, dedupes', () => {
    const normalizer = new SourceNormalizer();
    const classifier = new SourceClassifier();
    const deduper = new SourceDeduplicator();
    const normalized = normalizer.normalize([
      { title: 'Official', url: 'https://vendor.example/', snippet: 'home' },
      { title: 'Official dup', url: 'https://vendor.example', snippet: 'dup' },
      { title: 'News', url: 'https://rbc.ru/news/1', snippet: 'новость' },
    ]);
    const classified = classifier.classify(normalized, 'https://vendor.example');
    const deduped = deduper.dedupe(classified);
    expect(deduped.length).toBe(2);
    expect(deduped[0]?.classification).toBe('official');
    expect(deduped[1]?.classification).toBe('news');
  });
});
