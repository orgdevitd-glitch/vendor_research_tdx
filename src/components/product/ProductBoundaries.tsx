import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const DOES = [
  'ищет открытые источники',
  'структурирует данные',
  'сопоставляет сигналы',
  'показывает источники',
  'выделяет пробелы',
];

const DOES_NOT = [
  'не гарантирует абсолютную полноту',
  'не подменяет проверку',
  'не принимает финальное решение',
  'не рассчитывает точную долю рынка без данных',
];

export function ProductBoundaries({ className }: { className?: string }) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className={cn('space-y-6', className)}>
      <p className="max-w-xl text-md text-black-72">
        Инструмент помогает подготовить данные, но не принимает решение вместо руководителя.
      </p>

      <div className="hidden gap-8 md:grid md:grid-cols-2">
        <BoundaryColumn title="Делает" items={DOES} />
        <BoundaryColumn title="Не делает" items={DOES_NOT} muted />
      </div>

      <div className="md:hidden">
        <button
          type="button"
          className="flex w-full items-center justify-between border border-black-8 px-4 py-3 text-sm font-medium"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          Границы инструмента
          <ChevronDown
            className={cn('h-4 w-4 transition-transform', open && 'rotate-180')}
          />
        </button>
        {open ? (
          <div className="space-y-6 border border-t-0 border-black-8 p-4">
            <BoundaryColumn title="Делает" items={DOES} />
            <BoundaryColumn title="Не делает" items={DOES_NOT} muted />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function BoundaryColumn({
  title,
  items,
  muted,
}: {
  title: string;
  items: string[];
  muted?: boolean;
}) {
  return (
    <div>
      <h3 className="text-meta mb-4">{title}</h3>
      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item}
            className={cn(
              'flex gap-2 text-sm leading-relaxed',
              muted ? 'text-black-58' : 'text-black-72',
            )}
          >
            <span
              className={cn('mt-2 h-1 w-1 shrink-0 rounded-full', muted ? 'bg-black-18' : 'bg-yellow')}
              aria-hidden
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
