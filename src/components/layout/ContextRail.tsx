import { cn } from '@/lib/utils';

export function ContextRail({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <aside
      className={cn(
        'w-full shrink-0 lg:w-rail lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:self-start',
        className,
      )}
    >
      {children}
    </aside>
  );
}

export function ContentFrame({
  children,
  className,
  wide,
}: {
  children: React.ReactNode;
  className?: string;
  wide?: boolean;
}) {
  return (
    <div className={cn('min-w-0 flex-1', wide ? 'max-w-[920px]' : 'max-w-content', className)}>
      {children}
    </div>
  );
}

export function WorkspaceGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'mx-auto flex w-full max-w-layout flex-col gap-8 overflow-x-clip px-[var(--layout-gutter)] py-8 lg:flex-row lg:gap-12 lg:py-10',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function StickyActionBar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'sticky bottom-0 z-[var(--z-sticky)] -mx-[var(--layout-gutter)] border-t border-black-8 bg-white/95 px-[var(--layout-gutter)] py-4 backdrop-blur-sm lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none',
        className,
      )}
    >
      {children}
    </div>
  );
}
