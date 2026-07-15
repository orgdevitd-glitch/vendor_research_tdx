import { NumberTicker } from '@/components/visual/NumberReveal';
import { InsightPreview } from '@/components/visual/InsightPreview';
import { cn } from '@/lib/utils';

const OUTPUTS = [
  { label: 'Краткое управленческое резюме', key: 'summary' },
  { label: 'Оценки по трём направлениям', key: 'scores' },
  { label: 'Список рисков и вопросов', key: 'risks' },
  { label: 'Полный отчёт', key: 'report' },
] as const;

export function ProductOutputPreview({ className }: { className?: string }) {
  return (
    <div className={cn('grid gap-8 lg:grid-cols-[1fr_320px]', className)}>
      <div className="space-y-6">
        <p className="text-meta">Что получает пользователь</p>
        <ul className="space-y-4">
          {OUTPUTS.map((item, i) => (
            <li key={item.key} className="flex gap-4 border-b border-black-8 pb-4">
              <span className="text-2xl font-light tabular-nums text-black-18">
                0{i + 1}
              </span>
              <span className="text-sm font-medium text-black pt-1">{item.label}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-6 text-sm text-black-58">
          <span>
            <NumberTicker value={17} className="font-semibold text-black" /> источников
          </span>
          <span>
            <NumberTicker value={3} className="font-semibold text-black" /> оценки
          </span>
          <span>
            <NumberTicker value={1} className="font-semibold text-black" /> отчёт
          </span>
        </div>
      </div>
      <InsightPreview />
    </div>
  );
}
