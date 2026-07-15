import { StatusMarker } from '@/components/ui/StatusMarker';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { cn } from '@/lib/utils';

/** Shared journey data — single source for explainer, navigation, and live modes. */
export const PRODUCT_JOURNEY_STEPS = [
  {
    id: '01',
    title: 'Данные о вендоре',
    explanation: 'Название, сайт, страна и регион анализа.',
    phase: 'form' as const,
  },
  {
    id: '02',
    title: 'Область исследования',
    explanation: 'Категории, бренды, источники и цель.',
    phase: 'form' as const,
  },
  {
    id: '03',
    title: 'Проверка запроса',
    explanation: 'Сверка введённых данных перед запуском.',
    phase: 'form' as const,
  },
  {
    id: '04',
    title: 'Сбор информации',
    explanation: 'Поиск и проверка открытых источников.',
    phase: 'processing' as const,
  },
  {
    id: '05',
    title: 'Анализ',
    explanation: 'Структурирование выводов и оценок.',
    phase: 'processing' as const,
  },
  {
    id: '06',
    title: 'Формирование результата',
    explanation: 'Краткий отчёт в приложении и полный отчёт администратору.',
    phase: 'result' as const,
  },
] as const;

export type JourneyMapMode = 'explainer' | 'navigation' | 'live';

export type ProductJourneyMapProps = {
  mode: JourneyMapMode;
  activeIndex?: number;
  compact?: boolean;
  className?: string;
};

export function ProductJourneyMap({
  mode,
  activeIndex = -1,
  compact = false,
  className,
}: ProductJourneyMapProps) {
  const reduced = useReducedMotion();
  const steps = PRODUCT_JOURNEY_STEPS;

  return (
    <ol className={cn('space-y-0', className)}>
      {steps.map((step, index) => {
        const done = activeIndex >= 0 && index < activeIndex;
        const isActive = index === activeIndex;
        const showDetail = mode !== 'live' || isActive;

        return (
          <li
            key={step.id}
            className={cn(
              'flex gap-3',
              compact ? 'py-2' : 'py-3',
              mode === 'explainer' && 'border-b border-black-8 last:border-0',
            )}
          >
            <StatusMarker
              variant={done ? 'complete' : isActive ? 'active' : 'default'}
              className="mt-1.5 shrink-0"
              pulse={isActive && !reduced && mode === 'live'}
            />
            <div className="min-w-0">
              <p
                className={cn(
                  'text-sm',
                  isActive ? 'font-medium text-black' : done ? 'text-black-72' : 'text-black-40',
                )}
              >
                <span className="mr-2 tabular-nums text-xs">{step.id}</span>
                {step.title}
              </p>
              {showDetail && !compact ? (
                <p className="mt-0.5 text-xs leading-relaxed text-black-58">
                  {step.explanation}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function journeyActiveIndex(
  phase: 'form' | 'processing' | 'result' | 'home',
  formStepIndex = 0,
): number {
  if (phase === 'home') return -1;
  if (phase === 'form') return Math.min(formStepIndex, 2);
  if (phase === 'processing') return 4;
  return 5;
}
