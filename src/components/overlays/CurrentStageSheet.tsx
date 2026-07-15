import * as React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { ResearchStage } from '@shared/schemas/research';
import { getResearchStageLabel } from '@shared/types/research-status';
import { useAppNavigation } from '@/navigation/navigation-context';
import { cn } from '@/lib/utils';

const STAGE_EXPLAIN: Partial<Record<ResearchStage, string>> = {
  request_received: 'Заявка принята в очередь. Система готовит параметры поиска.',
  search_prepared: 'Формируются поисковые запросы по вашим категориям и региону.',
  searching: 'Ищем официальный сайт, каталоги и независимые источники.',
  sources_normalized: 'Источники очищены от дублей и ранжированы по надёжности.',
  analyzing: 'Сопоставляем данные и формируем предварительные выводы.',
  generating_report: 'Создаётся полный отчёт для администратора.',
  completed: 'Анализ завершён — результат доступен.',
};

export function CurrentStageSheet({
  open,
  onClose,
  stage,
}: {
  open: boolean;
  onClose: () => void;
  stage: ResearchStage;
}) {
  const { setActiveOverlay } = useAppNavigation();
  const label = getResearchStageLabel(stage);
  const explain = STAGE_EXPLAIN[stage] ?? 'Этап выполняется автоматически.';

  React.useEffect(() => {
    setActiveOverlay(open ? 'current-stage' : null);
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

  if (!open) return null;

  return createPortal(
    <>
      <button
        type="button"
        aria-label="Закрыть"
        className="fixed inset-0 z-[var(--z-overlay)] bg-black/20"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="current-stage-title"
        data-testid="current-stage-sheet"
        className={cn(
          'fixed z-[var(--z-overlay)] w-full max-w-md border border-black-12 bg-white shadow-popover',
          'inset-x-0 bottom-0 rounded-t-xl p-5 sm:inset-auto sm:bottom-auto sm:right-6 sm:top-24 sm:rounded-xl',
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-meta">Сейчас</p>
            <h2 id="current-stage-title" className="text-base font-semibold">
              {label}
            </h2>
          </div>
          <button type="button" className="pressable rounded-md p-2" onClick={onClose}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-black-58">{explain}</p>
      </div>
    </>,
    document.body,
  );
}
