import { env } from './env.js';

export const featureFlags = {
  quickDepth: env.FEATURE_QUICK_DEPTH,
  extendedDepth: env.FEATURE_EXTENDED_DEPTH,
  mockResearchApi: env.MOCK_RESEARCH_API,
} as const;
