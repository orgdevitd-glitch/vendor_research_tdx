/**
 * Optional stub handlers for local UI development without a live API.
 * Wire these into MSW or a mock fetch layer when needed.
 */
import { mockCompletedResearch, mockQueuedResearch } from './fixtures';

export const stubHandlers = {
  sessionAuthenticated: () => ({
    authenticated: true as const,
    expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
  }),
  sessionAnonymous: () => ({ authenticated: false as const }),
  features: () => ({
    quickDepth: false,
    extendedDepth: false,
    mockMode: true,
  }),
  researchList: () => ({ items: [mockQueuedResearch, mockCompletedResearch] }),
  researchResult: (token: string) =>
    token.includes('queued') ? mockQueuedResearch : mockCompletedResearch,
};
