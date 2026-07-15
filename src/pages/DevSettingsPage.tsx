import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useFeatures, useSession } from '@/features/auth/useAuth';

export function DevSettingsPage() {
  const session = useSession();
  const features = useFeatures(Boolean(session.data?.authenticated));

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Настройки разработчика</h1>
        <p className="text-sm text-muted">
          Индикаторы режима и feature flags. Секреты здесь не отображаются.
        </p>
      </div>

      {features.isLoading ? <LoadingState /> : null}
      {features.isError ? (
        <ErrorState
          title="Не удалось загрузить флаги"
          description="Нужна активная сессия."
          onRetry={() => void features.refetch()}
        />
      ) : null}

      {features.data ? (
        <Card>
          <CardHeader>
            <CardTitle>Режим и флаги</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span>Mock mode</span>
              <Badge variant={features.data.mockMode ? 'warning' : 'success'}>
                {features.data.mockMode ? 'Включён' : 'Выключен'}
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>Быстрая глубина (quick)</span>
              <Badge variant={features.data.quickDepth ? 'accent' : 'default'}>
                {features.data.quickDepth ? 'Доступна' : 'Скрыта'}
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>Расширенная глубина (extended)</span>
              <Badge variant={features.data.extendedDepth ? 'accent' : 'default'}>
                {features.data.extendedDepth ? 'Доступна' : 'Скрыта'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
