import { AnimatePresence, motion } from 'motion/react';
import * as React from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { useAppNavigation } from './navigation-context';

export function RouteTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { direction, transition } = useAppNavigation();
  const reduced = useReducedMotion();

  const key = `${location.pathname}`;

  // Keep a snapshot of each route's outlet so exiting pages do not re-render
  // with the next route's content (AnimatePresence + Outlet duplicate bug).
  const outletCache = React.useRef<Map<string, React.ReactNode>>(new Map());
  outletCache.current.set(key, children);

  const variants = React.useMemo(() => {
    if (reduced || transition === 'replace' || transition === 'reveal') {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      };
    }
    const enterX = direction < 0 ? -16 : 16;
    const exitX = direction < 0 ? 10 : -10;
    return {
      initial: { opacity: 0, x: enterX },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: exitX },
    };
  }, [direction, reduced, transition]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={key}
        initial={variants.initial}
        animate={variants.animate}
        exit={variants.exit}
        transition={{
          duration: reduced ? 0.12 : transition === 'replace' ? 0.18 : 0.24,
          ease: [0.23, 1, 0.32, 1],
        }}
        className="min-h-[50vh]"
      >
        {outletCache.current.get(key)}
      </motion.div>
    </AnimatePresence>
  );
}
