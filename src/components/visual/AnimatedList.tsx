import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { cn } from '@/lib/utils';

export function AnimatedListItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.li
      layout
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
      transition={{ duration: reduced ? 0.1 : 0.22, ease: [0.23, 1, 0.32, 1] }}
      className={cn(className)}
    >
      {children}
    </motion.li>
  );
}

export function AnimatedList({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  return (
    <ul className={cn('space-y-2', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((item) => (
          <AnimatedListItem
            key={item}
            className="flex items-center gap-2 text-xs text-black-58"
          >
            <span className="h-1 w-1 rounded-full bg-yellow" aria-hidden />
            {item}
          </AnimatedListItem>
        ))}
      </AnimatePresence>
    </ul>
  );
}
