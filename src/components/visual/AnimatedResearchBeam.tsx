import * as React from 'react';
import { motion } from 'motion/react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { FloatingContextChips } from './FloatingContextChip';
import { cn } from '@/lib/utils';

export type BeamNode = {
  id: string;
  label: string;
  sublabel?: string;
};

const DEFAULT_NODES: BeamNode[] = [
  { id: 'input', label: 'Данные пользователя' },
  { id: 'search', label: 'Поиск источников' },
  { id: 'verify', label: 'Проверка информации' },
  { id: 'analysis', label: 'Аналитика' },
  { id: 'report', label: 'Отчёт' },
];

const CONTEXT_LABELS = [
  'Проверяем официальный сайт',
  'Найдено 12 источников',
  'Формируем вывод',
];

export function AnimatedResearchBeam({
  nodes = DEFAULT_NODES,
  vertical = false,
  showChips = false,
  className,
}: {
  nodes?: BeamNode[];
  vertical?: boolean;
  showChips?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const nodeRefs = React.useRef<(HTMLElement | null)[]>([]);
  const [paths, setPaths] = React.useState<string[]>([]);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [chipIndex, setChipIndex] = React.useState(0);

  const measure = React.useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const next: string[] = [];
    for (let i = 0; i < nodeRefs.current.length - 1; i++) {
      const a = nodeRefs.current[i];
      const b = nodeRefs.current[i + 1];
      if (!a || !b) continue;
      const ar = a.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      if (vertical) {
        const x1 = ar.left + ar.width / 2 - cRect.left;
        const y1 = ar.bottom - cRect.top;
        const x2 = br.left + br.width / 2 - cRect.left;
        const y2 = br.top - cRect.top;
        next.push(`M ${x1} ${y1} L ${x2} ${y2}`);
      } else {
        const x1 = ar.right - cRect.left;
        const y1 = ar.top + ar.height / 2 - cRect.top;
        const x2 = br.left - cRect.left;
        const y2 = br.top + br.height / 2 - cRect.top;
        next.push(`M ${x1} ${y1} L ${x2} ${y2}`);
      }
    }
    setPaths(next);
  }, [vertical]);

  React.useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure, nodes.length, vertical]);

  React.useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % Math.max(1, nodes.length - 1));
    }, 6500);
    return () => window.clearInterval(id);
  }, [reduced, nodes.length]);

  React.useEffect(() => {
    if (!showChips || reduced) return;
    const id = window.setInterval(() => {
      setChipIndex((i) => (i + 1) % CONTEXT_LABELS.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [showChips, reduced]);

  const chipLabels = showChips
    ? [CONTEXT_LABELS[chipIndex]!, CONTEXT_LABELS[(chipIndex + 1) % CONTEXT_LABELS.length]!].filter(
        Boolean,
      )
    : [];

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden
      >
        {paths.map((d, i) => (
          <g key={i}>
            <path d={d} stroke="rgba(1,1,1,0.12)" strokeWidth={1} fill="none" />
            {!reduced && i === activeIndex ? (
              <motion.path
                d={d}
                stroke="#F8BC03"
                strokeWidth={2}
                fill="none"
                initial={{ pathLength: 0, opacity: 0.6 }}
                animate={{ pathLength: 1, opacity: [0.6, 1, 0.6] }}
                transition={{
                  pathLength: { duration: 2.2, ease: [0.23, 1, 0.32, 1] },
                  opacity: { duration: 2.2, repeat: Infinity },
                }}
              />
            ) : null}
          </g>
        ))}
      </svg>

      <ol
        className={cn(
          'relative z-[1]',
          vertical
            ? 'flex flex-col gap-8 pl-6'
            : 'grid grid-cols-2 gap-6 sm:grid-cols-3 lg:flex lg:justify-between lg:gap-4',
        )}
      >
        {nodes.map((node, index) => {
          const isActive = index === activeIndex || index === activeIndex + 1;
          return (
            <li
              key={node.id}
              ref={(el) => {
                nodeRefs.current[index] = el;
              }}
              className={cn('min-w-0', vertical && 'relative')}
            >
              {vertical ? (
                <span
                  className={cn(
                    'absolute -left-6 top-1.5 h-2 w-2 rounded-full border border-white',
                    isActive ? 'bg-yellow' : 'bg-black-12',
                  )}
                  aria-hidden
                />
              ) : null}
              <p
                className={cn(
                  'text-sm',
                  isActive ? 'font-medium text-black' : 'text-black-40',
                )}
              >
                {node.label}
              </p>
              {node.sublabel && isActive ? (
                <p className="mt-0.5 text-xs text-black-58">{node.sublabel}</p>
              ) : null}
            </li>
          );
        })}
      </ol>

      {showChips && chipLabels.length ? (
        <div className="relative z-[1] mt-6">
          <FloatingContextChips labels={chipLabels} />
        </div>
      ) : null}
    </div>
  );
}
