import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';

/**
 * Page scroll progress embedded in the header bottom edge.
 * Renders inside AppHeader — never floats over page headings.
 */
export function ScrollProgress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const scaleX = useTransform(smooth, [0, 1], [0, 1]);

  if (reduced) return null;

  return (
    <motion.div
      className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-yellow"
      style={{ scaleX }}
      aria-hidden
    />
  );
}
