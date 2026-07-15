import { describe, expect, it } from 'vitest';
import {
  directionForTransition,
  formStepToScreen,
  isTransitionAllowed,
  screenFromPath,
} from './navigation-state-machine';
import { legacyRedirectTarget, resolveFormStep } from './route-helpers';
import { guardResearchResultRoute, guardResearchStatusRoute } from './route-guards';
import { routes } from './route-config';
import { mockCompletedResearch, mockQueuedResearch } from '@/mocks/fixtures';

describe('navigation-state-machine', () => {
  it('maps paths to screens', () => {
    expect(screenFromPath('/', null)).toBe('home');
    expect(screenFromPath('/research/new', 'scope')).toBe('scope_step');
    expect(screenFromPath('/research/tok/status', null)).toBe('processing');
    expect(screenFromPath('/research/tok/result', null)).toBe('result');
  });

  it('allows happy-path transitions', () => {
    expect(isTransitionAllowed('vendor_step', 'scope_step')).toBe(true);
    expect(isTransitionAllowed('review_step', 'processing')).toBe(true);
    expect(isTransitionAllowed('processing', 'result')).toBe(true);
  });

  it('resolves direction', () => {
    expect(directionForTransition('scope_step', 'vendor_step')).toBe('back');
    expect(directionForTransition('processing', 'result')).toBe('reveal');
  });

  it('maps form steps', () => {
    expect(formStepToScreen('review')).toBe('review_step');
  });
});

describe('route-helpers', () => {
  it('redirects legacy paths', () => {
    expect(legacyRedirectTarget('/research/abc')).toBe('/research/abc/status');
    expect(legacyRedirectTarget('/research/result/abc')).toBe('/research/abc/result');
  });

  it('falls back unknown step to vendor', () => {
    expect(resolveFormStep('unknown')).toBe('vendor');
    expect(resolveFormStep(null)).toBe('vendor');
  });
});

describe('route-guards', () => {
  it('redirects completed status to result', () => {
    const guard = guardResearchStatusRoute(mockCompletedResearch, 'mock-public-token');
    expect(guard.action).toBe('redirect');
    if (guard.action === 'redirect') {
      expect(guard.to).toBe(routes.researchResult('mock-public-token'));
    }
  });

  it('redirects in-progress result to status', () => {
    const guard = guardResearchResultRoute(mockQueuedResearch, 'mock-queued-token');
    expect(guard.action).toBe('redirect');
    if (guard.action === 'redirect') {
      expect(guard.to).toBe(routes.researchStatus('mock-queued-token'));
    }
  });
});

describe('canonical routes', () => {
  it('builds status and result URLs', () => {
    expect(routes.researchStatus('tok')).toBe('/research/tok/status');
    expect(routes.researchResult('tok')).toBe('/research/tok/result');
  });
});
