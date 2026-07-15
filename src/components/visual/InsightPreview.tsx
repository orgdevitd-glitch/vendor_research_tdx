import { cn } from '@/lib/utils';

export function InsightPreview({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'space-y-4 border border-black-8 bg-black-2 p-5',
        className,
      )}
    >
      <p className="text-meta">Пример результата</p>
      <dl className="grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-black-58">Рыночное присутствие</dt>
          <dd className="mt-1 text-sm font-medium">Среднее</dd>
        </div>
        <div>
          <dt className="text-xs text-black-58">Уверенность</dt>
          <dd className="mt-1 text-sm font-medium">Высокая</dd>
        </div>
      </dl>
      <div className="flex gap-6 border-t border-black-8 pt-4 text-sm">
        <span>
          <strong className="font-semibold">17</strong> источников
        </span>
        <span>
          <strong className="font-semibold">3</strong> оценки
        </span>
        <span>
          <strong className="font-semibold">1</strong> отчёт
        </span>
      </div>
    </div>
  );
}
