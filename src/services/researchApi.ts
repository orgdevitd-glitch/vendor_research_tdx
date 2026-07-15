import type { CreateResearchInput, ResearchPublicView } from '@shared/types';
import { apiClient } from './apiClient';

export type ResearchListResponse = {
  items: ResearchPublicView[];
};

export const researchApi = {
  create(input: CreateResearchInput) {
    return apiClient<ResearchPublicView>('/api/research', {
      method: 'POST',
      body: JSON.stringify(input),
      headers: {
        'idempotency-key': input.idempotencyKey,
      },
    });
  },

  list() {
    return apiClient<ResearchListResponse>('/api/research');
  },

  getResult(publicToken: string) {
    return apiClient<ResearchPublicView>(
      `/api/research/result/${encodeURIComponent(publicToken)}`,
    );
  },

  retry(publicToken: string) {
    return apiClient<ResearchPublicView>(
      `/api/research/result/${encodeURIComponent(publicToken)}/retry`,
      { method: 'POST' },
    );
  },
};
