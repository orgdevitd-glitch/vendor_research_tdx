import * as React from 'react';
import { useMutation } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  MAX_ADDITIONAL_CONTEXT,
  MAX_BRANDS,
  MAX_CATEGORIES,
  MAX_COMPETITORS,
  MAX_PRIORITY_SOURCES,
} from '@config/research-limits';
import { CreateResearchSchema } from '@shared/schemas/research';
import { ArrowRight, ChevronRight } from '@/components/icons';
import { DirectionalStepTransition } from '@/components/motion/DirectionalStepTransition';
import { MorphingButtonContent } from '@/components/motion/MorphingButtonContent';
import {
  WorkspaceGrid,
  ContextRail,
  ContentFrame,
  StickyActionBar,
} from '@/components/layout/ContextRail';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { TagInput } from '@/components/ui/TagInput';
import { Textarea } from '@/components/ui/Textarea';
import {
  ContextualNotice,
  DraftSavedIndicator,
} from '@/components/feedback/ContextualNotice';
import { useFeatures } from '@/features/auth/useAuth';
import { useAppNavigation } from '@/navigation/navigation-context';
import {
  FORM_STEPS,
  indexFromStep,
  stepFromIndex,
  type ResearchFormStep,
} from '@/navigation/route-config';
import { resolveFormStep } from '@/navigation/route-helpers';
import { ApiClientError } from '@/services/apiClient';
import { researchApi } from '@/services/researchApi';
import { upsertSessionResearch } from '@/features/session-research-list/sessionResearchStorage';
import {
  clearDraft,
  draftHasContent,
  loadDraft,
  saveDraft,
  type ResearchDraft,
} from './draft';
import { FormStepHeaderMobile, FormStepRail } from './FormStepRail';
import { PrioritySourcesInput } from './PrioritySourcesInput';
import {
  stepInitiatorSchema,
  stepScopeSchema,
  stepVendorSchema,
  type ResearchFormValues,
} from './schema';

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-danger">{message}</p>;
}

export function ResearchCreateWizard() {
  const [searchParams] = useSearchParams();
  const features = useFeatures();
  const { nav, setFormDirty, setDraftSavedAt, draftSavedAt, requestLeaveToHome } =
    useAppNavigation();
  const submittingRef = React.useRef(false);
  const initialDraft = React.useMemo(() => loadDraft(), []);
  const idempotencyKey = initialDraft.idempotencyKey;
  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [stepError, setStepError] = React.useState<string | null>(null);

  const urlStep = resolveFormStep(searchParams.get('step'));
  const step = urlStep;
  const stepIndex = indexFromStep(step);

  // Sync URL step on first mount (missing or unknown step)
  React.useEffect(() => {
    const raw = searchParams.get('step');
    const valid = raw === 'vendor' || raw === 'scope' || raw === 'initiator' || raw === 'review';
    if (!raw || !valid) {
      nav.goToResearchStep(resolveFormStep(raw));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    return () => {
      submittingRef.current = false;
    };
  }, []);

  const form = useForm<ResearchFormValues>({
    defaultValues: initialDraft.values,
    mode: 'onBlur',
  });

  const values = form.watch();

  React.useEffect(() => {
    const dirty = draftHasContent({
      step,
      idempotencyKey,
      values: { ...values, depth: 'standard' },
    } as ResearchDraft);
    setFormDirty(dirty);
  }, [values, step, idempotencyKey, setFormDirty]);

  React.useEffect(() => {
    const next: ResearchDraft = {
      step,
      idempotencyKey,
      values: { ...values, depth: 'standard' },
    };
    saveDraft(next);
    const t = window.setTimeout(() => setDraftSavedAt(Date.now()), 400);
    return () => window.clearTimeout(t);
  }, [step, values, idempotencyKey, setDraftSavedAt]);

  const create = useMutation({
    mutationFn: researchApi.create,
    onSuccess: (view) => {
      clearDraft();
      setFormDirty(false);
      upsertSessionResearch({
        publicToken: view.publicToken,
        displayId: view.displayId,
        vendorName: view.vendorName,
        createdAt: view.createdAt,
        status: view.status,
      });
      nav.goToProcessing(view.publicToken);
    },
    onError: (error) => {
      submittingRef.current = false;
      if (error instanceof ApiClientError) {
        toast.error(error.message || 'Не удалось создать исследование');
        return;
      }
      toast.error('Не удалось создать исследование');
    },
  });

  const focusField = (id: string) => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(id);
      el?.focus();
    });
  };

  const validateStep = (s: ResearchFormStep): boolean => {
    setStepError(null);
    const current = form.getValues();

    if (s === 'vendor') {
      const parsed = stepVendorSchema.safeParse(current);
      if (!parsed.success) {
        const first = parsed.error.issues[0];
        if (first?.path[0]) {
          form.setError(first.path[0] as keyof ResearchFormValues, { message: first.message });
        }
        setStepError(first?.message ?? 'Проверьте данные');
        return false;
      }
      return true;
    }

    if (s === 'scope') {
      const parsed = stepScopeSchema.safeParse(current);
      if (!parsed.success) {
        const first = parsed.error.issues[0];
        const path = first?.path[0];
        if (path) {
          form.setError(path as keyof ResearchFormValues, { message: first.message });
          focusField(String(path));
        }
        setStepError(first?.message ?? 'Проверьте данные');
        return false;
      }
      return true;
    }

    if (s === 'initiator') {
      const parsed = stepInitiatorSchema.safeParse({ ...current, depth: 'standard' as const });
      if (!parsed.success) {
        const first = parsed.error.issues[0];
        if (first?.path[0]) {
          form.setError(first.path[0] as keyof ResearchFormValues, { message: first.message });
        }
        setStepError(first?.message ?? 'Проверьте данные');
        return false;
      }
      return true;
    }

    return true;
  };

  const goNext = () => {
    if (!validateStep(step)) return;
    const next = FORM_STEPS[Math.min(stepIndex + 1, FORM_STEPS.length - 1)]!;
    setDirection(1);
    nav.goToResearchStep(next, step);
  };

  const goBack = () => {
    setStepError(null);
    if (stepIndex === 0) {
      requestLeaveToHome();
      return;
    }
    const prev = FORM_STEPS[stepIndex - 1]!;
    setDirection(-1);
    nav.goToResearchStep(prev, step);
  };

  const goToStep = (targetIndex: number) => {
    if (targetIndex >= stepIndex) return;
    setStepError(null);
    const target = stepFromIndex(targetIndex);
    setDirection(targetIndex < stepIndex ? -1 : 1);
    nav.goToResearchStep(target, step);
  };

  const submit = () => {
    if (submittingRef.current || create.isPending) return;
    submittingRef.current = true;

    const payload = {
      ...form.getValues(),
      depth: 'standard' as const,
      idempotencyKey,
      officialWebsite: form.getValues().officialWebsite.trim() || undefined,
    };

    const parsed = CreateResearchSchema.safeParse(payload);
    if (!parsed.success) {
      submittingRef.current = false;
      const first = parsed.error.issues[0];
      setStepError(first?.message ?? 'Проверьте данные перед отправкой');
      toast.error(first?.message ?? 'Проверьте данные перед отправкой');
      return;
    }

    create.mutate(parsed.data);
  };

  const websiteEmpty = !values.officialWebsite?.trim();
  const showQuick = features.data?.quickDepth === true;
  const showExtended = features.data?.extendedDepth === true;

  const submitPhase = create.isPending
    ? 'loading'
    : create.isSuccess
      ? 'done'
      : 'idle';

  return (
    <>
      <FormStepHeaderMobile current={stepIndex} />
      <WorkspaceGrid>
        <ContextRail>
          <FormStepRail
            current={stepIndex}
            onStepClick={goToStep}
            summary={{
              vendor: values.vendorName || undefined,
              region: values.analysisRegion || undefined,
            }}
          />
        </ContextRail>

        <ContentFrame wide>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h1 id="route-heading" className="sr-only">
              Новый анализ — {step}
            </h1>
            <DraftSavedIndicator savedAt={draftSavedAt} />
          </div>

          <DirectionalStepTransition stepKey={step} direction={direction}>
            <div className="space-y-8 pb-28 lg:pb-8">
              {step === 'vendor' && (
                <fieldset className="space-y-6">
                  <legend className="sr-only">Данные вендора</legend>
                  <FieldGroup label="Название вендора *" htmlFor="vendorName">
                    <Input
                      id="vendorName"
                      placeholder="Например, ООО Компания или название бренда"
                      {...form.register('vendorName')}
                    />
                    <FieldError message={form.formState.errors.vendorName?.message} />
                  </FieldGroup>
                  <FieldGroup
                    label="Официальный сайт"
                    hint="Помогает не перепутать компании с одинаковыми названиями"
                    htmlFor="officialWebsite"
                  >
                    <Input
                      id="officialWebsite"
                      placeholder="example.com"
                      {...form.register('officialWebsite')}
                    />
                    <ContextualNotice open={websiteEmpty} tone="warning">
                      Без официального сайта точность идентификации компании может быть ниже.
                      Система попробует определить компанию по названию и региону.
                    </ContextualNotice>
                  </FieldGroup>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <FieldGroup label="Страна *" htmlFor="country">
                      <Input id="country" {...form.register('country')} />
                      <FieldError message={form.formState.errors.country?.message} />
                    </FieldGroup>
                    <FieldGroup label="Регион анализа *" htmlFor="analysisRegion">
                      <Input id="analysisRegion" {...form.register('analysisRegion')} />
                      <FieldError message={form.formState.errors.analysisRegion?.message} />
                    </FieldGroup>
                  </div>
                </fieldset>
              )}

              {step === 'scope' && (
                <fieldset className="space-y-6">
                  <legend className="sr-only">Область исследования</legend>
                  <FieldGroup label="Интересующие категории *">
                    <Controller
                      control={form.control}
                      name="categories"
                      render={({ field }) => (
                        <TagInput
                          value={field.value}
                          onChange={field.onChange}
                          maxTags={MAX_CATEGORIES}
                          placeholder="Категория + Enter"
                        />
                      )}
                    />
                    <p className="text-xs text-black-58">До {MAX_CATEGORIES} категорий</p>
                  </FieldGroup>
                  <FieldGroup label="Известные бренды">
                    <Controller
                      control={form.control}
                      name="knownBrands"
                      render={({ field }) => (
                        <TagInput
                          value={field.value}
                          onChange={field.onChange}
                          maxTags={MAX_BRANDS}
                          placeholder="Бренд + Enter"
                        />
                      )}
                    />
                  </FieldGroup>
                  <FieldGroup label="Известные конкуренты">
                    <Controller
                      control={form.control}
                      name="knownCompetitors"
                      render={({ field }) => (
                        <TagInput
                          value={field.value}
                          onChange={field.onChange}
                          maxTags={MAX_COMPETITORS}
                          placeholder="Конкурент + Enter"
                        />
                      )}
                    />
                  </FieldGroup>
                  <Controller
                    control={form.control}
                    name="prioritySources"
                    render={({ field }) => (
                      <PrioritySourcesInput
                        value={field.value}
                        onChange={field.onChange}
                        max={MAX_PRIORITY_SOURCES}
                      />
                    )}
                  />
                  <FieldGroup label="Цель исследования" htmlFor="researchGoal">
                    <Textarea
                      id="researchGoal"
                      placeholder="Что именно нужно понять по этому вендору?"
                      {...form.register('researchGoal')}
                    />
                  </FieldGroup>
                  <FieldGroup label="Дополнительный контекст" htmlFor="additionalContext">
                    <Textarea
                      id="additionalContext"
                      placeholder="Добавьте известные факты, вводные или особенности потенциального сотрудничества"
                      maxLength={MAX_ADDITIONAL_CONTEXT}
                      showCount
                      value={values.additionalContext}
                      {...form.register('additionalContext')}
                    />
                  </FieldGroup>
                </fieldset>
              )}

              {step === 'initiator' && (
                <fieldset className="space-y-6">
                  <legend className="sr-only">Инициатор</legend>
                  <FieldGroup label="Имя инициатора *" htmlFor="initiatorName">
                    <Input id="initiatorName" {...form.register('initiatorName')} />
                    <FieldError message={form.formState.errors.initiatorName?.message} />
                  </FieldGroup>
                  <FieldGroup label="Email инициатора *" htmlFor="initiatorEmail">
                    <Input
                      id="initiatorEmail"
                      type="email"
                      autoComplete="email"
                      {...form.register('initiatorEmail')}
                    />
                    <FieldError message={form.formState.errors.initiatorEmail?.message} />
                  </FieldGroup>
                  <FieldGroup label="Глубина исследования">
                    <div className="rounded-md border border-black-12 bg-black-2 px-4 py-3 text-sm">
                      Стандартное исследование
                    </div>
                    {(showQuick || showExtended) && (
                      <p className="text-xs text-black-58">
                        Дополнительные режимы скрыты в этой версии.
                      </p>
                    )}
                  </FieldGroup>
                </fieldset>
              )}

              {step === 'review' && (
                <div className="grid gap-10 lg:grid-cols-[1fr_280px] lg:gap-12">
                  <ReviewGrid values={values} />
                  <aside className="lg:sticky lg:top-24 lg:self-start">
                    <div className="space-y-4 border border-black-8 bg-black-2 p-5">
                      <h3 className="text-base font-semibold">Готово к запуску</h3>
                      <ul className="space-y-2 text-sm text-black-58">
                        <li className="flex gap-2">
                          <ChevronRight className="h-4 w-4 shrink-0 text-yellow" aria-hidden />
                          10 поисковых направлений
                        </li>
                        <li className="flex gap-2">
                          <ChevronRight className="h-4 w-4 shrink-0 text-yellow" aria-hidden />
                          Проверка источников
                        </li>
                        <li className="flex gap-2">
                          <ChevronRight className="h-4 w-4 shrink-0 text-yellow" aria-hidden />
                          Структурированный анализ
                        </li>
                        <li className="flex gap-2">
                          <ChevronRight className="h-4 w-4 shrink-0 text-yellow" aria-hidden />
                          Формирование отчёта
                        </li>
                      </ul>
                      <Button
                        type="button"
                        variant="yellow"
                        size="lg"
                        className="w-full"
                        onClick={submit}
                        disabled={create.isPending}
                      >
                        <MorphingButtonContent
                          phase={submitPhase}
                          labels={{
                            idle: (
                              <>
                                Запустить анализ
                                <ArrowRight className="h-4 w-4" />
                              </>
                            ),
                            loading: <>Создаём заявку…</>,
                            done: <>Анализ запущен</>,
                          }}
                        />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        className="w-full"
                        onClick={goBack}
                        disabled={create.isPending}
                      >
                        Вернуться и изменить
                      </Button>
                    </div>
                  </aside>
                </div>
              )}

              {stepError ? (
                <p className="text-sm text-danger" role="alert">
                  {stepError}
                </p>
              ) : null}

              {step !== 'review' && (
                <StickyActionBar>
                  <div className="flex items-center justify-between gap-3">
                    <Button type="button" variant="ghost" onClick={goBack}>
                      {stepIndex === 0 ? 'На главную' : 'Назад'}
                    </Button>
                    <Button type="button" variant="black" onClick={goNext} marker>
                      {step === 'initiator' ? 'Проверить данные' : 'Продолжить'}
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </StickyActionBar>
              )}
            </div>
          </DirectionalStepTransition>
        </ContentFrame>
      </WorkspaceGrid>
    </>
  );
}

function FieldGroup({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="text-sm font-medium text-black">
        {label}
      </Label>
      {hint ? <p className="text-xs text-black-58">{hint}</p> : null}
      {children}
    </div>
  );
}

function ReviewGrid({ values }: { values: ResearchFormValues }) {
  return (
    <div className="space-y-6">
      <h2 id="route-heading" className="text-2xl font-semibold tracking-tight">
        {values.vendorName || '—'}
      </h2>
      <dl className="grid gap-4 sm:grid-cols-2">
        <ReviewItem label="Сайт" value={values.officialWebsite.trim() || 'Не указан'} />
        <ReviewItem label="Регион" value={`${values.country} · ${values.analysisRegion}`} />
        <ReviewItem label="Категории" value={values.categories.join(', ') || '—'} wide />
        <ReviewItem label="Бренды" value={values.knownBrands.join(', ') || '—'} wide />
        <ReviewItem label="Конкуренты" value={values.knownCompetitors.join(', ') || '—'} wide />
        <ReviewItem label="Источники" value={values.prioritySources.join(', ') || '—'} wide />
        <ReviewItem label="Цель" value={values.researchGoal.trim() || '—'} wide />
        <ReviewItem
          label="Инициатор"
          value={`${values.initiatorName} · ${values.initiatorEmail}`}
          wide
        />
      </dl>
    </div>
  );
}

function ReviewItem({
  label,
  value,
  wide,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <dt className="text-meta mb-1">{label}</dt>
      <dd className="break-words text-sm leading-relaxed text-black-72">{value}</dd>
    </div>
  );
}
