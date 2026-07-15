import { cn } from '@/lib/utils';
import { BrandMark } from './BrandMark';

export function Wordmark({
  className,
  showMark = true,
  size = 'md',
}: {
  className?: string;
  showMark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {showMark ? <BrandMark size={size} /> : null}
      <span className={cn('font-semibold tracking-tight text-foreground', textSizes[size])}>
        Vendor Scope
      </span>
    </span>
  );
}
