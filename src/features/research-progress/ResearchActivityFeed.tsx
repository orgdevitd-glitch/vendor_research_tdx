import { AnimatePresence } from 'motion/react';
import type { ResearchStage } from '@shared/schemas/research';
import { getResearchStageLabel } from '@shared/types/research-status';
import { AnimatedListItem } from '@/components/visual/AnimatedList';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import * as React from 'react';

const STAGE_EVENTS: Partial<Record<ResearchStage, string>> = {
  request_received: 'Заявка принята',
  search_prepared: 'Подготовлены поисковые запросы',
  searching: 'Найден официальный сайт',
  sources_normalized: 'Источники очищены от дублей',
  analyzing: 'Начат аналитический этап',
  generating_report: 'Создаётся отчёт',
  writing_result: 'Формируется результат',
  completed: 'Анализ завершён',
};

const ORDER: ResearchStage[] = [
  'request_received',
  'search_prepared',
  'searching',
  'sources_normalized',
  'analyzing',
  'generating_report',
  'writing_result',
  'completed',
];

export function ResearchActivityFeed({ stage }: { stage: ResearchStage }) {
  const reduced = useReducedMotion();
  const stageIndex = ORDER.indexOf(stage);

  const events = React.useMemo(() => {
    const list: string[] = [];
    for (let i = 0; i <= stageIndex && i < ORDER.length; i++) {
      const s = ORDER[i]!;
      const msg = STAGE_EVENTS[s] ?? getResearchStageLabel(s);
      if (msg) list.push(msg);
    }
    return list.slice(-5);
  }, [stageIndex]);

  return (
    <div className="space-y-2" aria-live="polite" aria-label="События обработки">
      <p className="text-meta">Последние события</p>
      <ul className="space-y-1 border-l-2 border-black-8 pl-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {events.map((event) => (
            <AnimatedListItem
              key={event}
              className="text-sm text-black-72"
            >
              {reduced ? event : event}
            </AnimatedListItem>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

export function ResearchActivityItem({ label }: { label: string }) {
  return (
    <AnimatedListItem className="text-sm text-black-72">
      {label}
    </AnimatedListItem>
  );
}
