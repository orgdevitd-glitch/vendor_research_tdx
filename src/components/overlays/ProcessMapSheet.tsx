import * as React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import {
  ProductJourneyMap,
  journeyActiveIndex,
} from '@/components/product/ProductJourneyMap';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { useAppNavigation } from '@/navigation/navigation-context';
import { cn } from '@/lib/utils';

export type ProcessMapPhase = 'form' | 'processing' | 'result' | 'home';

export function ProcessMapSheet({
  open,
  onClose,
  phase,
  formStepIndex = 0,
  triggerRef,
}: {
  open: boolean;
  onClose: () => void;
  phase: ProcessMapPhase;
  formStepIndex?: number;
  triggerRef?: React.RefObject<HTMLElement | null>;
}) {
  const reduced = useReducedMotion();
  const { setActiveOverlay } = useAppNavigation();
  const panelRef = React.useRef<HTMLDivElement>(null);
  const activeIndex = journeyActiveIndex(phase, formStepIndex);

  React.useEffect(() => {
    setActiveOverlay(open ? 'process-map' : null);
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
    const prev = document.activeElement as HTMLElement | null;
    const trigger = triggerRef?.current ?? null;
    panelRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
      trigger?.focus?.();
    };
  }, [open, onClose, triggerRef]);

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
            transition={{ duration: reduced ? 0.1 : 0.16 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="process-map-title"
            className={cn(
              'fixed z-[var(--z-overlay)] flex max-h-[85vh] flex-col bg-white shadow-popover outline-none',
              'inset-x-0 bottom-0 rounded-t-xl border border-black-12 sm:inset-y-16 sm:bottom-auto sm:right-6 sm:left-auto sm:w-[380px] sm:rounded-xl',
            )}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: reduced ? 0.12 : 0.32, ease: [0.32, 0.72, 0, 1] }}
          >
            <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-black-12 sm:hidden" aria-hidden />
            <div className="flex items-start justify-between gap-3 border-b border-black-8 px-5 py-4">
              <div>
                <p className="text-meta">Навигация</p>
                <h2 id="process-map-title" className="text-base font-semibold">
                  Карта процесса
                </h2>
              </div>
              <button
                type="button"
                className="pressable rounded-md p-2 text-black-58 hover:bg-black-3"
                onClick={onClose}
                aria-label="Закрыть карту"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-4">
              <ProductJourneyMap mode="navigation" activeIndex={activeIndex} />
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

/** @deprecated use ProcessMapSheet */
export const ProcessMapPanel = ProcessMapSheet;
