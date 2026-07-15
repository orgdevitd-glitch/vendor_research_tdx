import type { ResearchFormStep } from './route-config';
import { parseFormStep } from './route-config';
import { loadDraft } from '@/features/research-create/draft';

const VALID_STEPS = new Set<ResearchFormStep>(['vendor', 'scope', 'initiator', 'review']);

/** Resolve the form step from URL search param with draft fallback. */
export function resolveFormStep(raw: string | null | undefined): ResearchFormStep {
  if (!raw) {
    const draft = loadDraft();
    return VALID_STEPS.has(draft.step) ? draft.step : 'vendor';
  }
  if (raw === 'vendor' || raw === 'scope' || raw === 'initiator' || raw === 'review') {
    return raw;
  }
  const legacy = parseFormStep(raw);
  if (legacy !== 'vendor' || raw === '0') return legacy;
  const draft = loadDraft();
  return VALID_STEPS.has(draft.step) ? draft.step : 'vendor';
}

/** Strip unknown query keys while preserving `step`. */
export function sanitizeFormSearch(search: string): string | null {
  const params = new URLSearchParams(search);
  const step = params.get('step');
  if (!step) return null;
  const clean = new URLSearchParams();
  clean.set('step', step);
  const next = clean.toString();
  const original = params.toString();
  return next !== original ? next : null;
}

export function isLegacyResearchPath(pathname: string): boolean {
  if (pathname === '/research/new') return false;
  // /research/:token (no /status or /result suffix)
  if (/^\/research\/[^/]+$/.test(pathname)) return true;
  // /research/result/:token
  if (pathname.startsWith('/research/result/')) return true;
  return false;
}

export function legacyRedirectTarget(pathname: string): string | null {
  const tokenOnly = pathname.match(/^\/research\/([^/]+)$/);
  if (tokenOnly && tokenOnly[1] !== 'new') {
    return `/research/${tokenOnly[1]}/status`;
  }
  const legacyResult = pathname.match(/^\/research\/result\/([^/]+)$/);
  if (legacyResult) {
    return `/research/${legacyResult[1]}/result`;
  }
  return null;
}
