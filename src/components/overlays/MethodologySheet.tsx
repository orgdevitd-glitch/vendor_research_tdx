import * as React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { useAppNavigation } from '@/navigation/navigation-context';
import { cn } from '@/lib/utils';

const POINTS = [
  'Используются только открытые источники — сайты, каталоги, публикации.',
  'Источники имеют разную надёжность; это отражено в уровне уверенности.',
  'Оценка предварительная и требует проверки человеком.',
  'Рекомендация не заменяет due diligence и переговоры с вендором.',
];

export function MethodologySheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const reduced = useReducedMotion();
  const { setActiveOverlay } = useAppNavigation();

  React.useEffect(() => {
    setActiveOverlay(open ? 'methodology' : null);
    return () => {
      if (open) setActiveOverlay(null);
    };
  }, [open, setActiveOverlay]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Закрыть"
            className="fixed inset-0 z-[var(--z-overlay)] bg-black/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="methodology-title"
            className={cn(
              'fixed z-[var(--z-overlay)] w-full max-w-md border border-black-12 bg-white shadow-popover',
              'inset-x-0 bottom-0 rounded-t-xl p-5 sm:inset-auto sm:bottom-auto sm:right-6 sm:top-24 sm:rounded-xl',
            )}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: reduced ? 0.1 : 0.28, ease: [0.32, 0.72, 0, 1] }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-meta">Методика</p>
                <h2 id="methodology-title" className="text-base font-semibold">
                  О методике оценки
                </h2>
              </div>
              <button type="button" className="pressable rounded-md p-2" onClick={onClose}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-4 space-y-3">
              {POINTS.map((point) => (
                <li key={point} className="flex gap-2 text-sm leading-relaxed text-black-58">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-yellow" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
