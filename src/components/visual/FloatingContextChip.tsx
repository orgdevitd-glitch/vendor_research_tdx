import { AnimatePresence, motion } from 'motion/react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { cn } from '@/lib/utils';

export function FloatingContextChip({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      layout
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
      transition={{ duration: reduced ? 0.1 : 0.22, ease: [0.23, 1, 0.32, 1] }}
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-black-8 bg-white px-3 py-1 text-xs text-black-72 shadow-sm',
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-yellow" aria-hidden />
      {label}
    </motion.span>
  );
}

export function FloatingContextChips({ labels }: { labels: string[] }) {
  const reduced = useReducedMotion();
  const visible = labels.slice(-3);
  return (
    <div className="flex flex-wrap gap-2" aria-live="polite">
      <AnimatePresence mode="popLayout" initial={false}>
        {visible.map((label) => (
          <FloatingContextChip key={label} label={label} />
        ))}
      </AnimatePresence>
      {!visible.length && reduced ? null : null}
    </div>
  );
}
