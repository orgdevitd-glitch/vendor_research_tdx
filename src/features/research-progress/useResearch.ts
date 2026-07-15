import { useQuery } from '@tanstack/react-query';
import type { ResearchPublicView } from '@shared/types';
import { researchApi } from '@/services/researchApi';

const POLL_MS = 3000;

function shouldPoll(status: ResearchPublicView['status'] | undefined): boolean {
  return status === 'queued' || status === 'processing';
}

export function useResearchResult(publicToken: string | undefined) {
  return useQuery({
    queryKey: ['research', 'result', publicToken],
    queryFn: () => researchApi.getResult(publicToken!),
    enabled: Boolean(publicToken),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return shouldPoll(status) ? POLL_MS : false;
    },
  });
}

export function useSessionResearchList() {
  return useQuery({
    queryKey: ['research', 'list'],
    queryFn: async () => {
      const res = await researchApi.list();
      return res.items;
    },
  });
}
