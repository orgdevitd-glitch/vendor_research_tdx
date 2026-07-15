import type { ResearchPublicView } from '@shared/types';
import { routes } from './route-config';

export type ResearchRouteGuard =
  | { action: 'stay' }
  | { action: 'redirect'; to: string; reason: string };

/** Completed research opened on status URL → result. */
export function guardResearchStatusRoute(
  research: ResearchPublicView | undefined,
  token: string,
): ResearchRouteGuard {
  if (!research) return { action: 'stay' };
  if (research.status === 'completed' || research.status === 'review_required') {
    return {
      action: 'redirect',
      to: routes.researchResult(token),
      reason: 'research_completed',
    };
  }
  return { action: 'stay' };
}

/** In-progress research opened on result URL → status. */
export function guardResearchResultRoute(
  research: ResearchPublicView | undefined,
  token: string,
): ResearchRouteGuard {
  if (!research) return { action: 'stay' };
  if (
    research.status === 'queued' ||
    research.status === 'processing'
  ) {
    return {
      action: 'redirect',
      to: routes.researchStatus(token),
      reason: 'research_in_progress',
    };
  }
  return { action: 'stay' };
}

/** Invalid public token — no data after load. */
export function guardUnknownToken(
  isLoading: boolean,
  isError: boolean,
  hasData: boolean,
): 'loading' | 'error' | 'ok' {
  if (isLoading) return 'loading';
  if (isError || !hasData) return 'error';
  return 'ok';
}
