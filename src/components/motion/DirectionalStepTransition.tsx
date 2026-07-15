import { AnimatePresence, motion } from 'motion/react';
import * as React from 'react';
import { useReducedMotion } from './ReducedMotionProvider';

export function DirectionalStepTransition({
  stepKey,
  direction,
  children,
  className,
}: {
  stepKey: string | number;
  direction: 1 | -1;
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const offset = direction > 0 ? 16 : -16;
  const prevKey = React.useRef(stepKey);
  const shouldAnimate = prevKey.current !== stepKey;
  React.useEffect(() => {
    prevKey.current = stepKey;
  }, [stepKey]);

  if (reduced) {
    return (
      <div className={className} key={stepKey}>
        {children}
      </div>
    );
  }

  return (
    <div className={className}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={stepKey}
          initial={
            shouldAnimate
              ? { opacity: 0, x: offset, scale: 0.98 }
              : false
          }
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -offset, scale: 0.98 }}
          transition={{
            duration: 0.24,
            ease: [0.23, 1, 0.32, 1],
          }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
