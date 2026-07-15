import { cn } from '@/lib/utils';

export function StatusMarker({
  variant = 'default',
  className,
  pulse,
}: {
  variant?: 'default' | 'active' | 'complete' | 'danger';
  className?: string;
  pulse?: boolean;
}) {
  return (
    <span
      className={cn(
        'relative inline-flex h-2.5 w-2.5 shrink-0 rounded-full',
        variant === 'default' && 'bg-black-12',
        variant === 'active' && 'bg-yellow',
        variant === 'complete' && 'bg-black',
        variant === 'danger' && 'bg-danger',
        pulse && variant === 'active' && 'animate-pulse-soft',
        className,
      )}
      aria-hidden
    />
  );
}
