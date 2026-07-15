import { Navigate, useParams } from 'react-router-dom';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Button } from '@/components/ui/Button';
import { useResearchResult } from '@/features/research-progress/useResearch';
import { ResearchResultView } from '@/features/research-result/ResearchResultView';
import { upsertSessionResearch } from '@/features/session-research-list/sessionResearchStorage';
import { useAppNavigation } from '@/navigation/navigation-context';
import { guardResearchResultRoute } from '@/navigation/route-guards';
import * as React from 'react';

export function ResearchResultPage() {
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
    const guard = guardResearchResultRoute(query.data, query.data.publicToken);
    if (guard.action === 'redirect') {
      nav.openResearchStatus(query.data.publicToken);
    }
  }, [query.data, nav]);

  if (!publicToken) {
    return <Navigate to="/" replace />;
  }

  if (query.isLoading) {
    return <LoadingState label="Загрузка результата…" />;
  }

  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-lg px-[var(--layout-gutter)] py-16">
        <ErrorState
          title="Результат недоступен"
          description="Исследование не найдено или сессия истекла."
          onRetry={() => void query.refetch()}
        />
        <div className="mt-4 flex gap-2">
          <Button type="button" variant="ghost" onClick={requestLeaveToHome}>
            На главную
          </Button>
          <Button type="button" variant="black" onClick={() => nav.goLogin()}>
            Войти заново
          </Button>
        </div>
      </div>
    );
  }

  if (
    query.data.status === 'queued' ||
    query.data.status === 'processing'
  ) {
    return <LoadingState label="Исследование ещё выполняется…" />;
  }

  return <ResearchResultView research={query.data} />;
}
