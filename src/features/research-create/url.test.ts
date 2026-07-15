import { describe, expect, it } from 'vitest';
import { normalizeUrl } from '@/lib/url';

describe('normalizeUrl', () => {
  it('adds https and strips trailing slash', () => {
    expect(normalizeUrl('example.com/path/')).toBe('https://example.com/path');
  });

  it('keeps existing scheme', () => {
    expect(normalizeUrl('http://example.com')).toBe('http://example.com');
  });

  it('lowercases host', () => {
    expect(normalizeUrl('HTTPS://Example.COM/A')).toBe('https://example.com/A');
  });
});
