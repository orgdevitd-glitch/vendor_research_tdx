import * as React from 'react';
import { ArrowRight, Plus } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { SessionResearchList } from '@/features/session-research-list/SessionResearchList';
import {
  clearSessionResearch,
  getActiveSessionResearch,
  loadSessionResearch,
  type SessionResearchItem,
} from '@/features/session-research-list/sessionResearchStorage';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ContextualNotice } from '@/components/feedback/ContextualNotice';
import { WorkspaceGrid, ContentFrame } from '@/components/layout/ContextRail';
import { useSessionResearchList } from '@/features/research-progress/useResearch';
import { useAppNavigation } from '@/navigation/navigation-context';
import { RESEARCH_STATUS_LABELS } from '@shared/schemas/research';
import { loadDraft, draftHasContent } from '@/features/research-create/draft';
import { AnimatedResearchBeam } from '@/components/visual/AnimatedResearchBeam';
import { SectionMarker } from '@/components/visual/SectionMarker';
import { BlurReveal } from '@/components/visual/BlurReveal';
import { ProductAudienceSwitcher } from '@/components/product/ProductAudienceSwitcher';
import { ProductAnalysisFunnel } from '@/components/product/ProductAnalysisFunnel';
import { ProductOutputPreview } from '@/components/product/ProductOutputPreview';
import { ProductBoundaries } from '@/components/product/ProductBoundaries';
import { ProductJourneyMap } from '@/components/product/ProductJourneyMap';
import { AnimatedList } from '@/components/visual/AnimatedList';
import { SourcePulse } from '@/components/visual/SourcePulse';
import { HomeFunnelGuide } from '@/components/visual/HomeFunnelGuide';
import { BackToTop } from '@/components/visual/BackToTop';

const WHY_POINTS = [
  {
    num: '01',
    title: 'Информация разбросана',
    text: 'Данные о вендоре лежат на десятках сайтов — от реестров до отраслевых каталогов. Без структуры легко упустить важный сигнал.',
  },
  {
    num: '02',
    title: 'Источники разного качества',
    text: 'Официальные материалы, агрегаторы и отзывы требуют отдельной проверки. Нужен единый стандарт отбора и ранжирования.',
  },
  {
    num: '03',
    title: 'Выводы сложно свести',
    text: 'Без структуры сложно сравнить вендоров и подготовить решение для руководства. Результат должен быть готов к обсуждению.',
  },
];

const ADVANTAGES = [
  'Единый сценарий вместо хаотичного поиска',
  'Проверенные источники с указанием ссылок',
  'Структура для совещания и go/no-go',
  'Прямая ссылка на результат в сессии',
];

const HOW_STEPS = [
  { id: '01', title: 'Ввод данных', events: ['Название и регион', 'Категории и цель'] },
  { id: '02', title: 'Поиск', events: ['Официальный сайт', '12+ источников'] },
  { id: '03', title: 'Проверка', events: ['Дедупликация', 'Ранжирование'] },
  { id: '04', title: 'Анализ', events: ['Оценки 1–5', 'Риски и пробелы'] },
  { id: '05', title: 'Отчёт', events: ['Резюме', 'Полный отчёт'] },
];

export function HomePage() {
  const list = useSessionResearchList();
  const { nav } = useAppNavigation();
  const [localItems, setLocalItems] = React.useState<SessionResearchItem[]>(() =>
    loadSessionResearch(),
  );
  const [active, setActive] = React.useState(() => getActiveSessionResearch());
  const [howStep, setHowStep] = React.useState(0);
  const draft = loadDraft();
  const hasDraft = draftHasContent(draft);
  const howRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    setLocalItems(loadSessionResearch());
    setActive(getActiveSessionResearch());
  }, [list.dataUpdatedAt]);

  const displayItems =
    localItems.length > 0
      ? localItems
      : (list.data ?? []).slice(0, 5).map((item) => ({
          publicToken: item.publicToken,
          displayId: item.displayId,
          vendorName: item.vendorName,
          createdAt: item.createdAt,
          status: item.status,
        }));

  const scrollToHow = () => {
    howRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative pb-16">
      <HomeFunnelGuide />
      <BackToTop />

      {/* Hero */}
      <section className="relative border-b border-black-8">
        <WorkspaceGrid className="items-center py-12 lg:py-20">
          <ContentFrame className="relative z-[1] space-y-8">
            <div className="space-y-5">
              <p className="text-meta">Vendor Scope · Research Instrument</p>
              <h1 id="route-heading" className="text-display max-w-lg">
                Предварительная
                <br />
                оценка вендоров
              </h1>
              <p className="max-w-md text-md text-black-58">
                Соберите открытые данные о компании, проверьте источники и получите
                структурированный материал для дальнейшего решения — без ручного обхода
                десятков сайтов.
              </p>
              <p className="max-w-md text-sm leading-relaxed text-black-58">
                <span className="font-medium text-black">Что это:</span> рабочий инструмент
                для первичной due diligence по вендору на основе публичных данных.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="black"
                size="lg"
                marker
                onClick={() => nav.startResearch()}
              >
                Начать исследование
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button type="button" variant="ghost" size="lg" onClick={scrollToHow}>
                Как это работает
              </Button>
            </div>
          </ContentFrame>

          <ContentFrame className="relative z-[1] hidden lg:block">
            <AnimatedResearchBeam showChips vertical={false} className="py-4" />
          </ContentFrame>
        </WorkspaceGrid>
        <div className="relative z-[1] mx-auto max-w-layout px-[var(--layout-gutter)] pb-8 lg:hidden">
          <AnimatedResearchBeam showChips vertical className="py-4" />
        </div>
      </section>

      {(active || hasDraft) && (
        <section className="relative z-[1] border-b border-black-8">
          <div className="mx-auto max-w-layout space-y-3 px-[var(--layout-gutter)] py-6">
            {active ? (
              <ContextualNotice open tone="info">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-black">
                      Исследование компании {active.vendorName} продолжается
                    </p>
                    <p className="text-xs text-black-58">
                      Текущий статус: {RESEARCH_STATUS_LABELS[active.status]}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => nav.openResearchStatus(active.publicToken)}
                  >
                    Открыть статус
                  </Button>
                </div>
              </ContextualNotice>
            ) : null}
            {hasDraft ? (
              <ContextualNotice open tone="neutral">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p>Есть незавершённый черновик анализа в этой вкладке.</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => nav.goToResearchStep(draft.step)}
                  >
                    Продолжить
                  </Button>
                </div>
              </ContextualNotice>
            ) : null}
          </div>
        </section>
      )}

      {/* Why */}
      <section className="relative z-[1] border-b border-black-8">
        <div className="mx-auto max-w-layout px-[var(--layout-gutter)] py-16">
          <BlurReveal>
            <SectionMarker index="01" label="ДЛЯ ЧЕГО" animate className="mb-6" />
            <h2 className="mb-4 max-w-lg text-2xl font-semibold tracking-tight">
              Не искать вручную по десяткам сайтов
            </h2>
            <p className="mb-10 max-w-2xl text-sm leading-relaxed text-black-58">
              Vendor Scope закрывает разрыв между «нужно быстро понять вендора» и «нет
              времени собирать всё вручную». Инструмент не заменяет экспертизу, но даёт
              стартовую базу для решения.
            </p>
          </BlurReveal>
          <div className="space-y-10">
            {WHY_POINTS.map((item, i) => (
              <BlurReveal key={item.num} delay={i * 0.06}>
                <div className="grid gap-4 border-t border-black-8 pt-8 sm:grid-cols-[80px_1fr]">
                  <span className="text-3xl font-light tabular-nums text-black-18">
                    {item.num}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-black-58">{item.text}</p>
                  </div>
                </div>
              </BlurReveal>
            ))}
          </div>
          <BlurReveal delay={0.12} className="mt-12">
            <p className="text-meta mb-4">Плюсы подхода</p>
            <ul className="flex flex-wrap gap-2">
              {ADVANTAGES.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-black-8 bg-white px-3 py-1.5 text-xs text-black-72"
                >
                  {item}
                </li>
              ))}
            </ul>
          </BlurReveal>
        </div>
      </section>

      {/* How */}
      <section ref={howRef} className="relative z-[1] scroll-mt-20 border-b border-black-8">
        <div className="mx-auto max-w-layout px-[var(--layout-gutter)] py-16">
          <BlurReveal>
            <SectionMarker index="02" label="КАК ЭТО РАБОТАЕТ" animate className="mb-6" />
            <h2 className="mb-4 text-2xl font-semibold tracking-tight">Как работает анализ</h2>
            <p className="mb-8 max-w-2xl text-sm leading-relaxed text-black-58">
              Пять последовательных этапов: от ваших входных данных до структурированного
              отчёта. Каждый шаг прозрачен — вы видите статус и ключевые события.
            </p>
          </BlurReveal>
          <SourcePulse className="mb-8 max-w-md" />
          <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
            <ol className="flex flex-col gap-4 sm:flex-row sm:flex-wrap lg:flex-col">
              {HOW_STEPS.map((step, i) => (
                <li key={step.id}>
                  <button
                    type="button"
                    className="pressable w-full border border-black-8 px-4 py-3 text-left transition-colors hover:border-black-18 data-[active=true]:border-black data-[active=true]:bg-black-2"
                    data-active={i === howStep}
                    onMouseEnter={() => setHowStep(i)}
                    onFocus={() => setHowStep(i)}
                  >
                    <span className="text-meta mr-2">{step.id}</span>
                    <span className="text-sm font-medium">{step.title}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="border border-black-8 bg-black-2 p-5">
              <p className="text-meta mb-3">{HOW_STEPS[howStep]?.title}</p>
              <AnimatedList items={HOW_STEPS[howStep]?.events ?? []} />
            </div>
          </div>
          <div className="mt-12 hidden lg:block">
            <ProductJourneyMap mode="explainer" activeIndex={howStep} />
          </div>
        </div>
      </section>

      {/* Audience */}
      <section className="relative z-[1] border-b border-black-8">
        <div className="mx-auto max-w-layout px-[var(--layout-gutter)] py-16">
          <BlurReveal>
            <SectionMarker index="03" label="ДЛЯ КОГО" animate className="mb-6" />
            <h2 className="mb-4 text-2xl font-semibold tracking-tight">Для кого</h2>
            <p className="mb-8 max-w-2xl text-sm leading-relaxed text-black-58">
              Инструмент создан для команд, которые принимают решения о вендорах на основе
              открытых данных — от первого контакта до управленческого обзора.
            </p>
          </BlurReveal>
          <ProductAudienceSwitcher />
        </div>
      </section>

      {/* Capabilities — funnel */}
      <section className="relative z-[1] border-b border-black-8">
        <div className="mx-auto max-w-layout px-[var(--layout-gutter)] py-16">
          <BlurReveal>
            <SectionMarker index="04" label="ЧТО АНАЛИЗИРУЕТСЯ" animate className="mb-6" />
            <h2 className="mb-4 text-2xl font-semibold tracking-tight">Что анализируется</h2>
            <p className="mb-8 max-w-2xl text-sm leading-relaxed text-black-58">
              Воронка показывает, как система сужает широкий контекст до конкретного
              управленческого вывода. Наведите на элемент — увидите пояснение.
            </p>
          </BlurReveal>
          <ProductAnalysisFunnel />
        </div>
      </section>

      {/* Output */}
      <section className="relative z-[1] border-b border-black-8">
        <div className="mx-auto max-w-layout px-[var(--layout-gutter)] py-16">
          <BlurReveal>
            <SectionMarker index="05" label="РЕЗУЛЬТАТ" animate className="mb-6" />
            <h2 className="mb-4 text-2xl font-semibold tracking-tight">
              Что получает пользователь
            </h2>
            <p className="mb-8 max-w-2xl text-sm leading-relaxed text-black-58">
              Не набор ссылок, а готовый материал: резюме для руководства, оценки по
              направлениям, список рисков и полный отчёт с указанием источников.
            </p>
          </BlurReveal>
          <ProductOutputPreview />
        </div>
      </section>

      {/* Boundaries */}
      <section className="relative z-[1] border-b border-black-8">
        <div className="mx-auto max-w-layout px-[var(--layout-gutter)] py-16">
          <BlurReveal>
            <SectionMarker index="06" label="ГРАНИЦЫ" animate className="mb-6" />
            <h2 className="mb-4 text-2xl font-semibold tracking-tight">
              Что система делает и не делает
            </h2>
            <p className="mb-6 max-w-xl text-sm leading-relaxed text-black-58">
              Прозрачные ограничения — часть дизайна инструмента. Он готовит данные, но
              решение остаётся за вашей командой.
            </p>
          </BlurReveal>
          <ProductBoundaries />
        </div>
      </section>

      {/* Session list */}
      <section className="relative z-[1]">
        <div className="mx-auto max-w-layout px-[var(--layout-gutter)] py-12">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Недавние в сессии</h2>
              <p className="text-sm text-black-58">
                До 5 ссылок этой вкладки. Результат сохраняется и доступен по прямой ссылке.
              </p>
            </div>
            <div className="flex gap-2">
              {displayItems.length > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    clearSessionResearch();
                    setLocalItems([]);
                  }}
                >
                  Очистить список
                </Button>
              ) : null}
              <Button type="button" variant="ghost" size="sm" onClick={() => nav.startResearch()}>
                <Plus className="h-4 w-4" />
                Новый
              </Button>
            </div>
          </div>
          {list.isLoading && displayItems.length === 0 ? (
            <LoadingState label="Загрузка…" />
          ) : null}
          {list.isError && displayItems.length === 0 ? (
            <ErrorState title="Не удалось загрузить" onRetry={() => void list.refetch()} />
          ) : null}
          <SessionResearchList
            items={displayItems}
            onOpen={(token, status) => {
              if (status === 'queued' || status === 'processing') {
                nav.openResearchStatus(token);
              } else {
                nav.openResearchResult(token);
              }
            }}
            onStartNew={() => nav.startResearch()}
          />
        </div>
      </section>
    </div>
  );
}
