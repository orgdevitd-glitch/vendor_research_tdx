import { cn } from '@/lib/utils';
import { StatusMarker } from '@/components/ui/StatusMarker';

const STEPS = [
  { num: '01', title: 'Вендор', desc: 'Сначала определим компанию, которую нужно исследовать.' },
  { num: '02', title: 'Область исследования', desc: 'Категории, бренды и приоритетные источники.' },
  { num: '03', title: 'Инициатор', desc: 'Кто запускает исследование.' },
  { num: '04', title: 'Проверка и запуск', desc: 'Проверьте данные перед отправкой.' },
];

export function FormStepRail({
  current,
  onStepClick,
  summary,
}: {
  current: number;
  onStepClick?: (step: number) => void;
  summary?: { vendor?: string; region?: string };
}) {
  return (
    <div className="space-y-8">
      <div className="space-y-2 lg:sticky lg:top-24">
        <p className="text-meta">
          Этап {String(current + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}
        </p>
        <h2 className="text-xl font-semibold tracking-tight">{STEPS[current]?.title}</h2>
        <p className="text-sm leading-relaxed text-black-58">{STEPS[current]?.desc}</p>
      </div>

      <nav aria-label="Шаги формы" className="hidden space-y-1 lg:block">
        {STEPS.map((step, index) => {
          const done = index < current;
          const active = index === current;
          const future = index > current;

          return (
            <button
              key={step.num}
              type="button"
              disabled={future || active}
              onClick={() => done && onStepClick?.(index)}
              className={cn(
                'pressable flex w-full items-start gap-3 rounded-md px-2 py-2.5 text-left',
                done && 'cursor-pointer hover:bg-black-2',
                (future || active) && 'cursor-default',
              )}
            >
              <StatusMarker
                variant={done ? 'complete' : active ? 'active' : 'default'}
                className="mt-1.5"
              />
              <span
                className={cn(
                  'text-sm',
                  active && 'font-medium text-black',
                  done && 'text-black-72',
                  future && 'text-black-40',
                )}
              >
                <span className="mr-2 tabular-nums text-xs">{step.num}</span>
                {step.title}
              </span>
            </button>
          );
        })}
      </nav>

      {summary?.vendor ? (
        <div className="hidden border-t border-black-8 pt-6 lg:block">
          <p className="text-meta mb-2">Контекст</p>
          <p className="text-sm font-medium text-black">{summary.vendor}</p>
          {summary.region ? (
            <p className="text-xs text-black-58">{summary.region}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function FormStepHeaderMobile({ current }: { current: number }) {
  const step = STEPS[current];
  if (!step) return null;

  return (
    <div className="sticky top-header z-[var(--z-sticky)] -mx-[var(--layout-gutter)] border-b border-black-8 bg-white/95 px-[var(--layout-gutter)] py-3 backdrop-blur-sm lg:hidden">
      <p className="text-meta">
        Этап {step.num} — {step.title}
      </p>
      <div className="mt-2 flex gap-1">
        {STEPS.map((_, i) => (
          <span
            key={i}
            className={cn(
              'h-0.5 flex-1 rounded-full',
              i <= current ? 'bg-yellow' : 'bg-black-8',
            )}
            aria-hidden
          />
        ))}
      </div>
    </div>
  );
}
