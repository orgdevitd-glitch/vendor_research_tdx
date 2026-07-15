import { motion } from 'motion/react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';

/** Single ambient pulse along a horizontal line — one per screen. */
export function SourcePulse({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  if (reduced) return null;

  return (
    <div className={className} aria-hidden>
      <div className="relative h-px w-full bg-black-12">
        <motion.span
          className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-yellow"
          animate={{ left: ['0%', '100%'], opacity: [0.4, 1, 0.4] }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: [0.23, 1, 0.32, 1],
          }}
        />
      </div>
    </div>
  );
}
