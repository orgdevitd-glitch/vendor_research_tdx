import * as React from 'react';
import { motion } from 'motion/react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { cn } from '@/lib/utils';

export function SectionMarker({
  index,
  label,
  className,
  animate = false,
}: {
  index: string;
  label: string;
  className?: string;
  animate?: boolean;
}) {
  const reduced = useReducedMotion();
  const ref = React.useRef<HTMLParagraphElement>(null);
  const [revealed, setRevealed] = React.useState(!animate || reduced);

  React.useEffect(() => {
    if (!animate || reduced) return;
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setRevealed(true);
          obs.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [animate, reduced]);

  return (
    <p ref={ref} className={cn('text-meta flex items-center gap-2', className)}>
      <span className="tabular-nums">{index}</span>
      <span className="text-black-18" aria-hidden>
        /
      </span>
      <span>{label}</span>
      <motion.span
        className="ml-1 h-1 w-0 rounded-full bg-yellow"
        aria-hidden
        initial={false}
        animate={{ width: revealed ? 16 : 0 }}
        transition={{ duration: reduced ? 0 : 0.28, ease: [0.23, 1, 0.32, 1] }}
      />
    </p>
  );
}
