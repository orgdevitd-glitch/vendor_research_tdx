import { cn } from '@/lib/utils';

export interface ProgressStepsProps {
  steps: string[];
  current: number;
  className?: string;
}

export function ProgressSteps({ steps, current, className }: ProgressStepsProps) {
  return (
    <nav aria-label="Шаги формы" className={cn('w-full', className)}>
      <ol className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-0">
        {steps.map((label, index) => {
          const active = index === current;
          const done = index < current;
          return (
            <li key={label} className="flex flex-1 items-center gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium',
                    done && 'bg-success text-white',
                    active && 'bg-accent text-accent-foreground',
                    !done && !active && 'border border-border bg-card text-muted',
                  )}
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    'text-sm',
                    active ? 'font-medium text-foreground' : 'text-muted',
                  )}
                >
                  {label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    'hidden h-px flex-1 sm:block',
                    done ? 'bg-success' : 'bg-border',
                  )}
                  aria-hidden
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
