import { cn } from '@/lib/utils';

export function LoadingState({
  label = 'Загрузка…',
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn('flex items-center gap-3 py-8 text-sm text-black-58', className)}
      role="status"
      aria-live="polite"
    >
      <span
        className="h-4 w-4 animate-spin rounded-full border-2 border-black-12 border-t-yellow"
        aria-hidden
      />
      <span>{label}</span>
    </div>
  );
}
