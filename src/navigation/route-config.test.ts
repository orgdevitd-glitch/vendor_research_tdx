import { describe, expect, it } from 'vitest';
import {
  breadcrumbFor,
  indexFromStep,
  matchRouteMeta,
  parseFormStep,
  routes,
  stepFromIndex,
} from './route-config';

describe('route-config', () => {
  it('parses form steps from search params', () => {
    expect(parseFormStep('vendor')).toBe('vendor');
    expect(parseFormStep('scope')).toBe('scope');
    expect(parseFormStep('2')).toBe('initiator');
    expect(parseFormStep(null)).toBe('vendor');
  });

  it('maps step index both ways', () => {
    expect(indexFromStep('review')).toBe(3);
    expect(stepFromIndex(1)).toBe('scope');
  });

  it('builds form step URLs', () => {
    expect(routes.formStep('review')).toBe('/research/new?step=review');
  });

  it('matches route metadata', () => {
    expect(matchRouteMeta('/research/new').id).toBe('research-new');
    expect(matchRouteMeta('/research/abc/status').section).toBe('processing');
    expect(matchRouteMeta('/research/abc/result').section).toBe('result');
    expect(matchRouteMeta('/research/result/abc').section).toBe('result');
  });

  it('builds breadcrumbs', () => {
    expect(breadcrumbFor('/')).toBe('Главная');
    expect(breadcrumbFor('/research/new', 'scope')).toContain('Этап 2 из 4');
  });
});
