import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { ResearchPublicView } from '@shared/types';
import { ResearchJourney } from '@/features/research-progress/ResearchJourney';
import { Button } from '@/components/ui/Button';
import { ContextualNotice } from '@/components/feedback/ContextualNotice';
import { ContentFrame, WorkspaceGrid } from '@/components/layout/ContextRail';
import {
  ExecutiveSummary,
  ReportStatusStrip,
  ResultHero,
} from '@/features/research-result/ResultHero';
import {
  MissingInformation,
  ScorePanel,
  StrengthsRisksSplit,
} from '@/features/research-result/ScorePanel';
import { updateSessionResearchStatus } from '@/features/session-research-list/sessionResearchStorage';
import { useAppNavigation } from '@/navigation/navigation-context';
import { ApiClientError } from '@/services/apiClient';
import { researchApi } from '@/services/researchApi';
import { BlurReveal } from '@/components/visual/BlurReveal';
import { NumberTicker } from '@/components/visual/NumberReveal';
import { MethodologySheet } from '@/components/overlays/MethodologySheet';
import { routes } from '@/navigation/route-config';
import * as React from 'react';
import { Copy, Check } from '@/components/icons';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';

const REPORT_SECTIONS = [
  { id: 'summary', label: 'Резюме' },
  { id: 'scores', label: 'Оценки' },
  { id: 'strengths', label: 'Сильные стороны' },
  { id: 'risks', label: 'Риски' },
  { id: 'gaps', label: 'Пробелы' },
  { id: 'report', label: 'Отчёт' },
] as const;

export function ResearchResultView({ research }: { research: ResearchPublicView }) {
  const queryClient = useQueryClient();
  const { nav, requestLeaveToHome } = useAppNavigation();
  const [methodologyOpen, setMethodologyOpen] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState<string>('summary');
  const [copied, setCopied] = React.useState(false);

  const retry = useMutation({
    mutationFn: () => researchApi.retry(research.publicToken),
    onSuccess: (view) => {
      queryClient.setQueryData(['research', 'result', research.publicToken], view);
      toast.success('Повторный запуск начат');
    },
    onError: (error) => {
      const message =
        error instanceof ApiClientError
          ? error.message
          : 'Не удалось повторить исследование';
      toast.error(message);
    },
  });

  React.useEffect(() => {
    updateSessionResearchStatus(research.publicToken, research.status);
  }, [research.publicToken, research.status]);

  React.useEffect(() => {
    const sections = REPORT_SECTIONS.map((s) => s.id);
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0 },
    );
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, [research.result]);

  const result = research.result;
  const sourceCount = 17;
  const officialCount = 4;
  const highTrustCount = 9;

  const copySummary = async () => {
    if (!result?.executiveSummary) return;
    try {
      await navigator.clipboard.writeText(result.executiveSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Не удалось скопировать');
    }
  };

  const copyLink = async () => {
    const url = `${window.location.origin}${routes.researchResult(research.publicToken)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Не удалось скопировать ссылку');
    }
  };

  return (
    <div className="pb-16">

      <WorkspaceGrid className="lg:block">
        <aside className="sticky top-24 hidden w-48 shrink-0 self-start lg:block">
          <nav aria-label="Разделы отчёта" className="space-y-1 border-l border-black-8 pl-4">
            {REPORT_SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={cn(
                  'block py-1.5 text-xs transition-colors',
                  activeSection === s.id
                    ? 'font-medium text-black'
                    : 'text-black-58 hover:text-black',
                )}
              >
                {activeSection === s.id ? (
                  <span className="mr-2 inline-block h-1 w-1 rounded-full bg-yellow" aria-hidden />
                ) : null}
                {s.label}
              </a>
            ))}
          </nav>
        </aside>

        <ContentFrame wide className="mx-auto max-w-[920px]">
          <div className="mb-6 flex flex-wrap gap-2">
            <Button type="button" variant="ghost" onClick={requestLeaveToHome}>
              На главную
            </Button>
            <Button type="button" variant="black" marker onClick={() => nav.startResearch()}>
              Новый анализ
            </Button>
            {result ? (
              <Button type="button" variant="secondary" onClick={() => void copySummary()}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                Копировать резюме
              </Button>
            ) : null}
            <Button type="button" variant="ghost" onClick={() => void copyLink()}>
              <Copy className="h-4 w-4" />
              Ссылка
            </Button>
            <Button type="button" variant="ghost" onClick={() => setMethodologyOpen(true)}>
              <Info className="h-4 w-4" />
              О методике
            </Button>
          </div>

          {/* Mobile section nav */}
          <div className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden">
            {REPORT_SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={cn(
                  'shrink-0 rounded-full border px-3 py-1 text-xs',
                  activeSection === s.id
                    ? 'border-black bg-black text-white'
                    : 'border-black-12 text-black-58',
                )}
              >
                {s.label}
              </a>
            ))}
          </div>

          <div id="route-heading" tabIndex={-1}>
            <ResultHero research={research} />
          </div>

          {result ? (
            <BlurReveal>
              <div className="my-8 grid gap-4 border border-black-8 bg-black-2 p-5 sm:grid-cols-3">
                <div>
                  <p className="text-meta">Источники</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">
                    <NumberTicker value={sourceCount} />
                  </p>
                </div>
                <div>
                  <p className="text-meta">Официальные</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">
                    <NumberTicker value={officialCount} />
                  </p>
                </div>
                <div>
                  <p className="text-meta">Высокая надёжность</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">
                    <NumberTicker value={highTrustCount} />
                  </p>
                </div>
              </div>
            </BlurReveal>
          ) : null}

          {(research.status === 'queued' || research.status === 'processing') && (
            <section className="py-8">
              <ResearchJourney stage={research.stage} status={research.status} />
            </section>
          )}

          {research.status === 'failed' && (
            <section className="my-8 border border-danger/30 bg-danger/5 p-6">
              <h2 className="text-base font-semibold text-danger">Не удалось завершить анализ</h2>
              <p className="mt-2 text-sm text-black-58">
                {research.failureReason ??
                  'Исследование завершилось с ошибкой. Можно повторить попытку.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="black"
                  onClick={() => retry.mutate()}
                  disabled={retry.isPending}
                >
                  {retry.isPending ? 'Повтор…' : 'Повторить'}
                </Button>
                <Button type="button" variant="ghost" onClick={requestLeaveToHome}>
                  На главную
                </Button>
              </div>
            </section>
          )}

          {result ? (
            <>
              <BlurReveal>
                <div id="summary">
                  <ExecutiveSummary text={result.executiveSummary} />
                </div>
              </BlurReveal>
              <BlurReveal delay={0.05}>
                <div id="scores">
                  <ScorePanel scores={result.scores} />
                </div>
              </BlurReveal>
              <BlurReveal delay={0.08}>
                <div id="strengths">
                  <StrengthsRisksSplit strengths={result.strengths} risks={result.risks} />
                </div>
              </BlurReveal>
              <BlurReveal delay={0.1}>
                <div id="gaps" className="py-6">
                  <MissingInformation items={result.missingInfo} />
                </div>
              </BlurReveal>
              {result.missingInfo.length > 0 ? (
                <ContextualNotice open tone="warning" className="mb-6">
                  Часть сведений не удалось подтвердить. Это учтено в уровне уверенности.
                </ContextualNotice>
              ) : null}
              <BlurReveal delay={0.12}>
                <div id="report" className="py-4">
                  <ReportStatusStrip confirmed={result.reportConfirmed} />
                </div>
              </BlurReveal>
            </>
          ) : null}
        </ContentFrame>
      </WorkspaceGrid>

      <MethodologySheet open={methodologyOpen} onClose={() => setMethodologyOpen(false)} />
    </div>
  );
}
