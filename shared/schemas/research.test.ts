import { describe, expect, it } from 'vitest';
import { CreateResearchSchema, ResearchResultSchema } from '../schemas/research.js';
import { normalizeUrl } from '../schemas/common.js';

describe('CreateResearchSchema', () => {
  it('accepts valid payload', () => {
    const parsed = CreateResearchSchema.parse({
      vendorName: 'Acme',
      country: 'Россия',
      analysisRegion: 'Россия',
      categories: ['IT'],
      knownBrands: [],
      knownCompetitors: [],
      prioritySources: [],
      initiatorName: 'Иван',
      initiatorEmail: 'ivan@example.com',
      idempotencyKey: '11111111-1111-1111-1111-111111111111',
    });
    expect(parsed.vendorName).toBe('Acme');
    expect(parsed.depth).toBe('standard');
  });

  it('rejects too many categories', () => {
    expect(() =>
      CreateResearchSchema.parse({
        vendorName: 'Acme',
        categories: ['a', 'b', 'c', 'd', 'e', 'f'],
        initiatorName: 'Иван',
        initiatorEmail: 'ivan@example.com',
        idempotencyKey: '11111111-1111-1111-1111-111111111111',
      }),
    ).toThrow();
  });
});

describe('ResearchResultSchema', () => {
  it('validates scores 1-5', () => {
    const r = ResearchResultSchema.parse({
      executiveSummary: 'ok',
      recommendation: 'go',
      confidence: 4,
      strengths: ['a'],
      risks: ['b'],
      missingInfo: [],
      scores: {
        reliability: 4,
        marketPresence: 3,
        productFit: 5,
        financialSignals: 2,
        riskFlags: 1,
      },
      reportConfirmed: true,
    });
    expect(r.confidence).toBe(4);
  });
});

describe('normalizeUrl', () => {
  it('adds https and strips trailing slash', () => {
    expect(normalizeUrl('example.com/path/')).toBe('https://example.com/path');
  });

  it('keeps existing scheme', () => {
    expect(normalizeUrl('http://example.com')).toBe('http://example.com');
  });
});
