import { Check } from 'lucide-react';
import type { ResearchStage } from '@shared/schemas/research';
import { RESEARCH_STAGE_LABELS } from '@shared/schemas/research';
import { cn } from '@/lib/utils';

const ORDERED_STAGES: ResearchStage[] = [
  'request_received',
  'search_prepared',
  'searching',
  'sources_normalized',
  'analyzing',
  'validating',
  'storing_artifacts',
  'generating_report',
  'writing_result',
  'notifying',
  'completed',
];

export interface StageIndicatorProps {
  stage: ResearchStage;
  status?: string;
  className?: string;
}

export function StageIndicator({ stage, status, className }: StageIndicatorProps) {
  const currentIndex = ORDERED_STAGES.indexOf(stage);
  const failed = status === 'failed';

  return (
    <ol className={cn('space-y-2', className)}>
      {ORDERED_STAGES.map((item, index) => {
        const done = !failed && (status === 'completed' || index < currentIndex);
        const active = !failed && index === currentIndex && status !== 'completed';
        const errored = failed && index === currentIndex;

        return (
          <li key={item} className="flex items-center gap-3 text-sm">
            <span
              className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs',
                done && 'border-success bg-success text-white',
                active && 'border-accent bg-[color-mix(in_srgb,var(--accent)_12%,white)] text-accent',
                errored && 'border-danger bg-[color-mix(in_srgb,var(--danger)_12%,white)] text-danger',
                !done && !active && !errored && 'border-border text-muted',
              )}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
            </span>
            <span
              className={cn(
                done && 'text-foreground',
                active && 'font-medium text-foreground',
                errored && 'font-medium text-danger',
                !done && !active && !errored && 'text-muted',
              )}
            >
              {RESEARCH_STAGE_LABELS[item]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
