import { Navigate, useParams } from 'react-router-dom';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Button } from '@/components/ui/Button';
import { ResearchProgressPanel } from '@/features/research-progress/ResearchProgressPanel';
import { useResearchResult } from '@/features/research-progress/useResearch';
import {
  upsertSessionResearch,
  updateSessionResearchStatus,
} from '@/features/session-research-list/sessionResearchStorage';
import { useAppNavigation } from '@/navigation/navigation-context';
import { guardResearchStatusRoute } from '@/navigation/route-guards';
import * as React from 'react';

export function ResearchStatusPage() {
  const { publicToken } = useParams<{ publicToken: string }>();
  const query = useResearchResult(publicToken);
  const { nav, requestLeaveToHome } = useAppNavigation();

  React.useEffect(() => {
    if (!query.data) return;
    upsertSessionResearch({
      publicToken: query.data.publicToken,
      displayId: query.data.displayId,
      vendorName: query.data.vendorName,
      createdAt: query.data.createdAt,
      status: query.data.status,
    });
  }, [query.data]);

  React.useEffect(() => {
    if (!query.data) return;
    const guard = guardResearchStatusRoute(query.data, query.data.publicToken);
    if (guard.action === 'redirect') {
      updateSessionResearchStatus(query.data.publicToken, query.data.status);
      nav.goToResult(query.data.publicToken);
    }
  }, [query.data, nav]);

  if (!publicToken) {
    return <Navigate to="/" replace />;
  }

  if (query.isLoading) {
    return <LoadingState label="Загрузка статуса…" />;
  }

  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-lg px-[var(--layout-gutter)] py-16">
        <ErrorState
          title="Исследование не найдено"
          description="Проверьте ссылку или вернитесь на главную."
          onRetry={() => void query.refetch()}
        />
        <div className="mt-4 flex gap-2">
          <Button type="button" variant="ghost" onClick={requestLeaveToHome}>
            На главную
          </Button>
          <Button type="button" variant="black" onClick={() => nav.startResearch()}>
            Новый анализ
          </Button>
        </div>
      </div>
    );
  }

  if (
    query.data.status === 'completed' ||
    query.data.status === 'review_required'
  ) {
    return <LoadingState label="Открываем результат…" />;
  }

  return <ResearchProgressPanel research={query.data} />;
}
