import { motion, useScroll, useTransform } from 'motion/react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';

/**
 * Ambient funnel contours linking Home sections — decorative only.
 */
export function HomeFunnelGuide() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const y1 = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 120]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 80]);
  const opacity = useTransform(scrollYProgress, [0, 0.08, 0.92, 1], [0.5, 0.35, 0.35, 0.2]);

  if (reduced) {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <svg
          className="absolute left-1/2 top-0 h-full w-[min(920px,95vw)] -translate-x-1/2 text-black-08"
          viewBox="0 0 920 2400"
          preserveAspectRatio="xMidYMin slice"
          fill="none"
        >
          <path d="M80 0 L840 0 L720 2400 L200 2400 Z" stroke="currentColor" strokeWidth="1" />
          <path d="M160 400 L760 400 L680 2000 L240 2000 Z" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ opacity }}
      aria-hidden
    >
      <motion.svg
        className="absolute left-1/2 top-0 h-[220%] w-[min(920px,95vw)] -translate-x-1/2 text-black-08"
        viewBox="0 0 920 2400"
        preserveAspectRatio="xMidYMin slice"
        fill="none"
        style={{ y: y1 }}
      >
        <motion.path
          d="M40 0 L880 0 L760 2400 L160 2400 Z"
          stroke="currentColor"
          strokeWidth="1"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
        />
        <motion.path
          d="M120 320 L800 320 L700 2080 L220 2080 Z"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 6"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 1.4, delay: 0.15, ease: [0.23, 1, 0.32, 1] }}
        />
      </motion.svg>
      <motion.svg
        className="absolute left-1/2 top-[18%] h-[180%] w-[min(640px,72vw)] -translate-x-1/2 text-yellow-18"
        viewBox="0 0 640 2000"
        preserveAspectRatio="xMidYMin slice"
        fill="none"
        style={{ y: y2 }}
      >
        <path d="M80 0 L560 0 L480 2000 L160 2000 Z" stroke="currentColor" strokeWidth="1" />
      </motion.svg>
    </motion.div>
  );
}
