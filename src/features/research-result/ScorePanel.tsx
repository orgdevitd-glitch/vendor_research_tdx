import type { ResearchScores } from '@shared/types';
import { SCORE_LABELS } from '@shared/types/research-status';
import { ScoreBar } from '@/components/ui/ScoreBar';

const DISPLAY_SCORES: (keyof ResearchScores)[] = [
  'marketPresence',
  'productFit',
  'riskFlags',
];

const SCORE_HINTS: Partial<Record<keyof ResearchScores, string>> = {
  marketPresence: 'Представленность в каналах и география',
  productFit: 'Соответствие категориям и потенциал',
};

export function ScorePanel({ scores }: { scores: ResearchScores }) {
  return (
    <section className="border-y border-black-8 py-8">
      <h2 className="text-meta mb-6">Оценки</h2>
      <div className="grid divide-y divide-black-8 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {DISPLAY_SCORES.map((key) => (
          <div key={key} className="px-0 py-4 first:pt-0 sm:px-6 sm:py-0 sm:first:pl-0">
            <ScoreBar
              label={SCORE_LABELS[key]}
              value={scores[key]}
              inverted={key === 'riskFlags'}
              hint={SCORE_HINTS[key]}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export function StrengthsRisksSplit({
  strengths,
  risks,
}: {
  strengths: string[];
  risks: string[];
}) {
  return (
    <section className="grid gap-10 py-10 lg:grid-cols-2 lg:gap-16">
      <FindingsColumn title="Сильные стороны" items={strengths.slice(0, 5)} variant="strength" />
      <FindingsColumn title="Риски и ограничения" items={risks.slice(0, 5)} variant="risk" />
    </section>
  );
}

function FindingsColumn({
  title,
  items,
  variant,
}: {
  title: string;
  items: string[];
  variant: 'strength' | 'risk';
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-meta">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-black-58">Не удалось подтвердить</p>
      ) : (
        <ul className="space-y-4">
          {items.map((item) => (
            <li key={item} className="flex gap-3 text-sm leading-relaxed text-black-72">
              <span
                className={
                  variant === 'strength'
                    ? 'mt-2 h-px w-4 shrink-0 bg-black'
                    : 'mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-danger'
                }
                aria-hidden
              />
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function MissingInformation({ items }: { items: string[] }) {
  if (items.length === 0) return null;

  return (
    <section className="border border-black-12 px-5 py-6">
      <div className="flex items-start gap-4">
        <span className="text-2xl font-light tabular-nums text-black-40" aria-hidden>
          ?
        </span>
        <div className="space-y-3">
          <h2 className="text-base font-medium text-black">Что не удалось подтвердить</h2>
          <ul className="space-y-2 text-sm leading-relaxed text-black-58">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
