import * as React from 'react';
import { createPortal } from 'react-dom';
import { useAppNavigation } from './navigation-context';
import { Button } from '@/components/ui/Button';

export function UnsavedChangesGuard() {
  const { leaveConfirmOpen, confirmLeave, cancelLeave } = useAppNavigation();

  React.useEffect(() => {
    if (!leaveConfirmOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancelLeave();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [leaveConfirmOpen, cancelLeave]);

  if (!leaveConfirmOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[var(--z-overlay)] flex items-end justify-center bg-black/30 p-4 sm:items-center"
      role="presentation"
      onClick={cancelLeave}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="leave-dialog-title"
        className="w-full max-w-md rounded-xl border border-black-12 bg-white p-6 shadow-popover"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="leave-dialog-title" className="text-lg font-semibold tracking-tight">
          Выйти из анализа?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-black-58">
          Введённые данные сохранятся в этой вкладке, и вы сможете продолжить позже.
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="ghost" onClick={cancelLeave}>
            Остаться
          </Button>
          <Button type="button" variant="black" onClick={confirmLeave}>
            Выйти на главную
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
