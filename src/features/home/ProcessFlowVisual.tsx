import { motion } from 'motion/react';
import * as React from 'react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';

const STEPS = [
  { id: 'input', label: 'INPUT' },
  { id: 'search', label: 'SEARCH' },
  { id: 'analysis', label: 'ANALYSIS' },
  { id: 'report', label: 'REPORT' },
] as const;

export function ProcessFlowVisual() {
  const reduced = useReducedMotion();
  const [active, setActive] = React.useState(0);

  React.useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setActive((a) => (a + 1) % STEPS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [reduced]);

  return (
    <div
      className="relative pl-8"
      aria-hidden
      onMouseLeave={() => !reduced && setActive(0)}
    >
      <div className="absolute bottom-6 left-[7px] top-6 w-px bg-black-12" />

      <ol className="space-y-8">
        {STEPS.map((step, index) => {
          const isActive = index === active;
          const isPast = index < active;

          return (
            <li
              key={step.id}
              className="relative"
              onMouseEnter={() => !reduced && setActive(index)}
            >
              <motion.span
                className="absolute -left-8 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white"
                animate={{
                  backgroundColor: isActive
                    ? '#f8bc03'
                    : isPast
                      ? '#010101'
                      : 'rgba(1,1,1,0.08)',
                  scale: isActive ? 1.1 : 1,
                }}
                transition={{ duration: reduced ? 0 : 0.28, ease: [0.23, 1, 0.32, 1] }}
              />
              <p
                className={
                  isActive
                    ? 'text-sm font-semibold tracking-wide text-black'
                    : 'text-sm tracking-wide text-black-40'
                }
              >
                {step.label}
              </p>
              {isActive ? (
                <p className="mt-1 text-xs text-black-58">
                  {index === 0 && 'Данные о вендоре и контекст'}
                  {index === 1 && 'Поиск и проверка источников'}
                  {index === 2 && 'Структурированный анализ'}
                  {index === 3 && 'Краткий результат и отчёт'}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
