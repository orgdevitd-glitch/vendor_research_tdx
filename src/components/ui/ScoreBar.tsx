import * as React from 'react';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';

export interface ScoreBarProps {
  value: number;
  max?: number;
  label?: string;
  inverted?: boolean;
  className?: string;
  hint?: string;
}

export function ScoreBar({
  value,
  max = 5,
  label,
  inverted = false,
  className,
  hint,
}: ScoreBarProps) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(max, Math.round(value)));
  const [filled, setFilled] = React.useState(reduced ? clamped : 0);

  React.useEffect(() => {
    if (reduced) {
      setFilled(clamped);
      return;
    }
    setFilled(0);
    const t = requestAnimationFrame(() => setFilled(clamped));
    return () => cancelAnimationFrame(t);
  }, [clamped, reduced]);

  const fillClass = inverted ? 'bg-danger' : 'bg-black';

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-baseline justify-between gap-3">
        {label ? <span className="text-sm text-black-72">{label}</span> : <span />}
        <span className="text-2xl font-semibold tabular-nums tracking-tight">{clamped}</span>
      </div>
      <div
        className="flex gap-1"
        role="img"
        aria-label={`${label ?? 'Оценка'}: ${clamped} из ${max}`}
      >
        {Array.from({ length: max }, (_, index) => (
          <div
            key={index}
            className="h-1.5 flex-1 overflow-hidden rounded-sm bg-black-8"
          >
            <div
              className={cn('h-full origin-left rounded-sm', fillClass)}
              style={{
                transform: index < filled ? 'scaleX(1)' : 'scaleX(0)',
                transitionProperty: 'transform',
                transitionDuration: reduced ? '0ms' : '280ms',
                transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
                transitionDelay: reduced ? '0ms' : `${index * 50}ms`,
              }}
            />
          </div>
        ))}
      </div>
      {hint ? <p className="text-xs text-black-58">{hint}</p> : null}
      {inverted ? (
        <p className="text-xs text-black-58">5 означает высокий риск</p>
      ) : null}
    </div>
  );
}
