import { Button } from '@/components/ui/Button';

export function ErrorState({
  title = 'Что-то пошло не так',
  description,
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-5">
      <div className="space-y-1">
        <h3 className="text-base font-medium text-danger">{title}</h3>
        {description ? <p className="text-sm text-muted">{description}</p> : null}
      </div>
      {onRetry ? (
        <Button type="button" variant="secondary" onClick={onRetry}>
          Повторить
        </Button>
      ) : null}
    </div>
  );
}
