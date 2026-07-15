import { ArrowRight, FileText, Plus } from '@/components/icons';
import { StatusBadge } from '@/components/feedback/StatusBadge';
import { Button } from '@/components/ui/Button';
import { formatDateRu } from '@/lib/utils';
import type { SessionResearchItem } from './sessionResearchStorage';
import type { ResearchStatus } from '@shared/schemas/research';

export function SessionResearchList({
  items,
  onOpen,
  onStartNew,
}: {
  items: SessionResearchItem[];
  onOpen: (token: string, status: ResearchStatus) => void;
  onStartNew: () => void;
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 border border-dashed border-black-12 px-6 py-10">
        <FileText className="h-8 w-8 text-black-18" aria-hidden />
        <div className="space-y-1">
          <h3 className="text-base font-medium text-black">Пока нет исследований</h3>
          <p className="text-sm text-black-58">
            Создайте первое предварительное исследование вендора.
          </p>
        </div>
        <Button type="button" variant="black" marker onClick={onStartNew}>
          <Plus className="h-4 w-4" />
          Новое исследование
        </Button>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-black-8">
      {items.map((item) => (
        <li key={item.publicToken}>
          <button
            type="button"
            onClick={() => onOpen(item.publicToken, item.status)}
            className="pressable group flex w-full items-center justify-between gap-4 py-4 text-left"
          >
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate font-medium text-black">{item.vendorName}</span>
                <StatusBadge status={item.status} />
              </div>
              <div className="text-sm text-black-58">
                <span className="tabular-nums">{item.displayId}</span>
                <span className="mx-2 text-black-18">·</span>
                <span>{formatDateRu(item.createdAt)}</span>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-black-40 transition-transform duration-fast ease-out group-hover:translate-x-0.5 group-hover:text-black" />
          </button>
        </li>
      ))}
    </ul>
  );
}
