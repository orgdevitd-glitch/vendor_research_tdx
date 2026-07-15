import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { cn } from '@/lib/utils';

const SHOW_AFTER_PX = 480;

export function BackToTop({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER_PX);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible ? (
        <motion.button
          type="button"
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: reduced ? 0.1 : 0.22, ease: [0.23, 1, 0.32, 1] }}
          onClick={scrollTop}
          aria-label="Наверх"
          className={cn(
            'pressable fixed bottom-6 right-[max(1rem,var(--layout-gutter))] z-[var(--z-sticky)]',
            'flex h-11 w-11 items-center justify-center rounded-full border border-black-12 bg-white shadow-raised',
            'text-black hover:border-black-18 hover:bg-black-2',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-30',
            className,
          )}
        >
          <ArrowUp className="h-4 w-4" strokeWidth={2} />
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}
