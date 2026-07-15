import { cn } from '@/lib/utils';

export function BrandMark({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: 'h-7 w-7',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  };

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-md bg-black',
        sizes[size],
        className,
      )}
      aria-hidden
    >
      <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow" />
      <span className="absolute bottom-1.5 left-1/2 h-px w-3 -translate-x-1/2 bg-yellow/60" />
    </span>
  );
}
