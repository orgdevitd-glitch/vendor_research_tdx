import { getRecommendationLabel } from '@shared/types/research-status';
import type { ResearchPublicView } from '@shared/types';
import { StatusBadge } from '@/components/feedback/StatusBadge';
import { formatDateRu } from '@/lib/utils';
import { cn } from '@/lib/utils';

export function ResultHero({ research }: { research: ResearchPublicView }) {
  const result = research.result;
  const recommendation = result
    ? getRecommendationLabel(result.recommendation)
    : null;

  return (
    <header className="grid gap-8 border-b border-black-8 pb-10 lg:grid-cols-[1fr_minmax(280px,360px)] lg:gap-12">
      <div className="space-y-4">
        <p className="text-meta">Результат исследования</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {research.vendorName}
        </h1>
        <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-black-58">
          <div>
            <dt className="sr-only">ID</dt>
            <dd className="tabular-nums font-medium text-black">{research.displayId}</dd>
          </div>
          <div>
            <dt className="sr-only">Дата</dt>
            <dd>{formatDateRu(research.createdAt)}</dd>
          </div>
          <div>
            <dt className="sr-only">Инициатор</dt>
            <dd>{research.initiatorName}</dd>
          </div>
        </dl>
        <StatusBadge status={research.status} />
      </div>

      {recommendation && result ? (
        <div className="relative border-l-[3px] border-yellow bg-yellow-8 px-5 py-4">
          <p className="text-meta mb-2">Предварительная рекомендация</p>
          <p className="text-lg font-semibold leading-snug tracking-tight text-black">
            {recommendation}
          </p>
          <p className="mt-2 text-sm text-black-58">
            Уверенность:{' '}
            <span className="font-medium text-black">{result.confidence}/5</span>
          </p>
        </div>
      ) : null}
    </header>
  );
}

export function ExecutiveSummary({ text }: { text: string }) {
  return (
    <section className="grid gap-6 py-10 lg:grid-cols-[3px_1fr]">
      <div className="vs-yellow-marker hidden lg:block" aria-hidden />
      <div className="space-y-3">
        <h2 className="text-meta">Управленческое резюме</h2>
        <p className="max-w-2xl text-xl leading-relaxed tracking-tight text-black sm:text-[1.75rem] sm:leading-snug">
          {text}
        </p>
      </div>
    </section>
  );
}

export function ReportStatusStrip({ confirmed }: { confirmed: boolean }) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 border border-black-8 px-4 py-3',
        confirmed ? 'bg-black-2' : 'bg-white',
      )}
    >
      <span
        className={cn(
          'mt-1 h-2 w-2 shrink-0 rounded-full',
          confirmed ? 'bg-black' : 'bg-black-12',
        )}
        aria-hidden
      />
      <p className="text-sm text-black-72">
        {confirmed
          ? 'Полный отчёт сформирован и направлен администратору.'
          : 'Не удалось сформировать полный отчёт. Основной результат исследования сохранён.'}
      </p>
    </div>
  );
}
