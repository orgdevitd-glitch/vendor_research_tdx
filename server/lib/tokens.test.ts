import { describe, expect, it } from 'vitest';
import { generateDisplayId, generatePublicToken } from './tokens.js';

describe('tokens', () => {
  it('generates long public token', () => {
    const t = generatePublicToken();
    expect(t.length).toBeGreaterThanOrEqual(40);
  });

  it('formats display id', () => {
    const id = generateDisplayId(new Date('2026-07-14T10:00:00Z'), 7);
    expect(id).toBe('VENDOR-20260714-0007');
  });
});
