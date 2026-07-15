import { motion, AnimatePresence } from 'motion/react';
import * as React from 'react';
import { useReducedMotion } from './ReducedMotionProvider';

export function MorphingButtonContent({
  phase,
  labels,
}: {
  phase: 'idle' | 'loading' | 'done';
  labels: { idle: React.ReactNode; loading: React.ReactNode; done: React.ReactNode };
}) {
  const reduced = useReducedMotion();
  const content = labels[phase];

  if (reduced) {
    return <span>{content}</span>;
  }

  return (
    <span className="relative inline-flex min-w-[8rem] items-center justify-center">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={phase}
          initial={{ opacity: 0, filter: 'blur(2px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(2px)' }}
          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          className="inline-flex items-center gap-2"
        >
          {content}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
