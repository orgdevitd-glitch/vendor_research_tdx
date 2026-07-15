import { motion } from 'motion/react';
import type { ResearchStage } from '@shared/schemas/research';
import { RESEARCH_STAGE_LABELS } from '@shared/schemas/research';
import { Check } from '@/components/icons';
import { StatusMarker } from '@/components/ui/StatusMarker';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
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

const STAGE_DESCRIPTIONS: Partial<Record<ResearchStage, string>> = {
  searching:
    'Проверяем официальный сайт, бренды, категории и каналы продаж.',
  analyzing: 'Сопоставляем источники и формируем структурированные выводы.',
  generating_report: 'Готовим полный отчёт для администратора.',
};

export function ResearchJourney({
  stage,
  status,
  sourceCount,
  className,
}: {
  stage: ResearchStage;
  status?: string;
  sourceCount?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const currentIndex = ORDERED_STAGES.indexOf(stage);
  const failed = status === 'failed';
  const completed = status === 'completed';

  return (
    <div
      className={cn('relative', className)}
      aria-live="polite"
      aria-atomic="false"
      role="status"
    >
      <div className="absolute bottom-4 left-[11px] top-4 w-px bg-black-8" aria-hidden />

      <ol className="relative space-y-1">
        {ORDERED_STAGES.map((item, index) => {
          const done = !failed && (completed || index < currentIndex);
          const active = !failed && !completed && index === currentIndex;
          const errored = failed && index === currentIndex;
          const future = !done && !active && !errored;
          const description = active ? STAGE_DESCRIPTIONS[item] : undefined;

          return (
            <li key={item}>
              <JourneyStage
                index={index}
                label={RESEARCH_STAGE_LABELS[item]}
                done={done}
                active={active}
                errored={errored}
                future={future}
                description={description}
                reduced={reduced}
              />
            </li>
          );
        })}
      </ol>

      {sourceCount !== undefined && sourceCount > 0 ? (
        <p className="mt-6 text-sm text-black-58">
          Найдено источников:{' '}
          <span className="tabular-nums font-medium text-black">{sourceCount}</span>
        </p>
      ) : null}
    </div>
  );
}

function JourneyStage({
  index,
  label,
  done,
  active,
  errored,
  future,
  description,
  reduced,
}: {
  index: number;
  label: string;
  done: boolean;
  active: boolean;
  errored: boolean;
  future: boolean;
  description?: string;
  reduced: boolean;
}) {
  const num = String(index + 1).padStart(2, '0');

  return (
    <motion.div
      layout={!reduced}
      className={cn(
        'relative grid grid-cols-[28px_1fr] gap-x-4 py-3 pl-0',
        active && 'rounded-lg bg-yellow-8 px-3 -mx-3',
      )}
      transition={{ duration: reduced ? 0 : 0.28, ease: [0.23, 1, 0.32, 1] }}
    >
      <div className="relative z-[1] flex flex-col items-center pt-0.5">
        {done ? (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-white">
            <Check className="h-3.5 w-3.5" />
          </span>
        ) : active ? (
          <span className="flex h-6 w-6 items-center justify-center">
            <StatusMarker variant="active" pulse={!reduced} className="h-3 w-3" />
          </span>
        ) : errored ? (
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-danger bg-white">
            <StatusMarker variant="danger" className="h-2 w-2" />
          </span>
        ) : (
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-black-12 bg-white">
            <span className="text-[10px] tabular-nums text-black-40">{num}</span>
          </span>
        )}
      </div>

      <div className="min-w-0 space-y-1">
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              'text-xs tabular-nums',
              active || done ? 'text-black' : 'text-black-40',
            )}
          >
            {num}
          </span>
          <span
            className={cn(
              'text-sm',
              active && 'font-medium text-black',
              done && 'text-black-72',
              errored && 'font-medium text-danger',
              future && 'text-black-40',
            )}
          >
            {label}
          </span>
        </div>
        {description ? (
          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm leading-relaxed text-black-58"
          >
            {description}
          </motion.p>
        ) : null}
      </div>
    </motion.div>
  );
}

/** Compact mini pipeline for launch confirmation */
export function MiniPipeline({ stage, status }: { stage: ResearchStage; status?: string }) {
  const currentIndex = ORDERED_STAGES.indexOf(stage);
  const showCount = Math.min(5, ORDERED_STAGES.length);

  return (
    <div className="space-y-3" aria-hidden>
      {ORDERED_STAGES.slice(0, showCount).map((item, index) => {
        const done = status === 'completed' || index < currentIndex;
        const active = index === currentIndex && status !== 'completed';
        return (
          <div key={item} className="flex items-center gap-3 text-xs">
            <StatusMarker
              variant={done ? 'complete' : active ? 'active' : 'default'}
              pulse={active}
            />
            <span className={cn(active ? 'font-medium text-black' : 'text-black-58')}>
              {RESEARCH_STAGE_LABELS[item]}
            </span>
          </div>
        );
      })}
    </div>
  );
}
