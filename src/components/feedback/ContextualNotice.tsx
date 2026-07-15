import { AnimatePresence, motion } from 'motion/react';
import * as React from 'react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { cn } from '@/lib/utils';

export type NoticeTone = 'info' | 'saved' | 'warning' | 'neutral';

export function ContextualNotice({
  open,
  tone = 'info',
  children,
  className,
  onDismiss,
}: {
  open: boolean;
  tone?: NoticeTone;
  children: React.ReactNode;
  className?: string;
  onDismiss?: () => void;
}) {
  const reduced = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -2 }}
          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          className={cn(
            'relative overflow-hidden border border-black-8 bg-black-2 px-4 py-3 text-sm text-black-72',
            tone === 'saved' && 'border-black-8',
            tone === 'warning' && 'border-black-12',
            className,
          )}
          role="status"
        >
          <span
            className={cn(
              'absolute bottom-2 left-0 top-2 w-0.5 rounded-full',
              tone === 'info' && 'bg-yellow',
              tone === 'saved' && 'bg-black',
              tone === 'warning' && 'bg-yellow',
              tone === 'neutral' && 'bg-black-18',
            )}
            aria-hidden
          />
          <div className="flex items-start justify-between gap-3 pl-2">
            <div className="min-w-0 flex-1">{children}</div>
            {onDismiss ? (
              <button
                type="button"
                className="shrink-0 text-xs text-black-58 hover:text-black"
                onClick={onDismiss}
                aria-label="Закрыть"
              >
                ×
              </button>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function DraftSavedIndicator({ savedAt }: { savedAt: number | null }) {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    if (!savedAt) return;
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), 1800);
    return () => window.clearTimeout(t);
  }, [savedAt]);

  return (
    <ContextualNotice open={visible} tone="saved" className="inline-flex border-0 bg-transparent px-0 py-0">
      <span className="text-xs text-black-58">Черновик сохранён</span>
    </ContextualNotice>
  );
}
