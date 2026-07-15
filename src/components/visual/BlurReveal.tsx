import * as React from 'react';
import { motion } from 'motion/react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { cn } from '@/lib/utils';

export function BlurReveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = React.useState(reduced);

  React.useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setRevealed(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduced]);

  return (
    <motion.div
      ref={ref}
      className={cn(className)}
      initial={false}
      animate={
        revealed
          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
          : { opacity: 0, y: 8, filter: reduced ? 'blur(0px)' : 'blur(6px)' }
      }
      transition={{
        duration: reduced ? 0.12 : 0.26,
        delay: revealed ? 0 : delay,
        ease: [0.23, 1, 0.32, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
