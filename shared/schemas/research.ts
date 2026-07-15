import { z } from 'zod';
import {
  MAX_ADDITIONAL_CONTEXT,
  MAX_BRANDS,
  MAX_CATEGORIES,
  MAX_COMPETITORS,
  MAX_PRIORITY_SOURCES,
} from '../../config/research-limits.js';
import { normalizeUrlSchema, urlStringSchema } from './common.js';

export const ResearchStatusSchema = z.enum([
  'queued',
  'processing',
  'review_required',
  'completed',
  'failed',
  'cancelled',
]);

export const ResearchStageSchema = z.enum([
  'request_received',
  'search_prepared',
  'searching',
  'sources_normalized',
  'analyzing',
  'validating',
  'storing_artifacts',
  'generating_report',
  'writing_result',
  'notifying',
  'completed',
]);

export const RESEARCH_STATUS_LABELS = {
  queued: 'В очереди',
  processing: 'В обработке',
  review_required: 'Требуется проверка',
  completed: 'Завершено',
  failed: 'Ошибка',
  cancelled: 'Отменено',
} as const satisfies Record<z.infer<typeof ResearchStatusSchema>, string>;

export const RESEARCH_STAGE_LABELS = {
  request_received: 'Заявка принята',
  search_prepared: 'Подготовка поиска',
  searching: 'Поиск источников',
  sources_normalized: 'Обработка источников',
  analyzing: 'Анализ',
  validating: 'Проверка результата',
  storing_artifacts: 'Сохранение материалов',
  generating_report: 'Формирование отчёта',
  writing_result: 'Запись результата',
  notifying: 'Уведомление',
  completed: 'Готово',
} as const satisfies Record<z.infer<typeof ResearchStageSchema>, string>;

export const RecommendationSchema = z.enum(['go', 'conditional', 'no_go']);

export const RECOMMENDATION_LABELS = {
  go: 'Рекомендуется',
  conditional: 'Условно',
  no_go: 'Не рекомендуется',
} as const satisfies Record<z.infer<typeof RecommendationSchema>, string>;

export const ResearchDepthSchema = z.enum(['standard', 'quick', 'extended']);

export const SCORE_LABELS = {
  reliability: 'Надёжность',
  marketPresence: 'Присутствие на рынке',
  productFit: 'Соответствие продукта',
  financialSignals: 'Финансовые сигналы',
  riskFlags: 'Риск-флаги',
} as const;

export const ResearchScoresSchema = z.object({
  reliability: z.number().int().min(1).max(5),
  marketPresence: z.number().int().min(1).max(5),
  productFit: z.number().int().min(1).max(5),
  financialSignals: z.number().int().min(1).max(5),
  riskFlags: z.number().int().min(1).max(5),
});

export const ResearchResultSchema = z.object({
  executiveSummary: z.string().min(1),
  recommendation: RecommendationSchema,
  confidence: z.number().int().min(1).max(5),
  strengths: z.array(z.string()).default([]),
  risks: z.array(z.string()).default([]),
  missingInfo: z.array(z.string()).default([]),
  scores: ResearchScoresSchema,
  reportConfirmed: z.boolean().default(false),
});

const optionalWebsiteSchema = z
  .union([z.literal(''), urlStringSchema])
  .optional()
  .transform((value) => {
    if (!value) return undefined;
    return normalizeUrlSchema.parse(value);
  });

export const CreateResearchSchema = z.object({
  idempotencyKey: z.string().uuid('Некорректный ключ идемпотентности'),
  vendorName: z.string().trim().min(1, 'Укажите название вендора'),
  officialWebsite: optionalWebsiteSchema,
  country: z.string().trim().min(1, 'Укажите страну').default('Россия'),
  analysisRegion: z.string().trim().min(1, 'Укажите регион анализа').default('Россия'),
  categories: z
    .array(z.string().trim().min(1))
    .min(1, 'Укажите хотя бы одну категорию')
    .max(MAX_CATEGORIES, `Не более ${MAX_CATEGORIES} категорий`),
  knownBrands: z
    .array(z.string().trim().min(1))
    .max(MAX_BRANDS, `Не более ${MAX_BRANDS} брендов`)
    .default([]),
  knownCompetitors: z
    .array(z.string().trim().min(1))
    .max(MAX_COMPETITORS, `Не более ${MAX_COMPETITORS} конкурентов`)
    .default([]),
  prioritySources: z
    .array(normalizeUrlSchema)
    .max(MAX_PRIORITY_SOURCES, `Не более ${MAX_PRIORITY_SOURCES} приоритетных источников`)
    .default([]),
  researchGoal: z.string().trim().default(''),
  additionalContext: z
    .string()
    .max(MAX_ADDITIONAL_CONTEXT, `Не более ${MAX_ADDITIONAL_CONTEXT} символов`)
    .default(''),
  initiatorName: z.string().trim().min(1, 'Укажите имя инициатора'),
  initiatorEmail: z.string().trim().email('Укажите корректный email'),
  depth: ResearchDepthSchema.default('standard'),
});

/** @deprecated Prefer CreateResearchSchema */
export const CreateResearchRequestSchema = CreateResearchSchema;

export const ResearchPublicViewSchema = z.object({
  id: z.string().min(1),
  displayId: z.string().min(1),
  publicToken: z.string().min(1),
  status: ResearchStatusSchema,
  stage: ResearchStageSchema,
  statusLabel: z.string(),
  stageLabel: z.string(),
  vendorName: z.string(),
  initiatorName: z.string(),
  initiatorEmail: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  completedAt: z.string().nullable(),
  result: ResearchResultSchema.nullable(),
  failureReason: z.string().nullable(),
});

export const ResearchRecordSchema = z.object({
  id: z.string().min(1),
  displayId: z.string().min(1),
  publicToken: z.string().min(1),
  sessionId: z.string().min(1),
  idempotencyKey: z.string().min(1),
  status: ResearchStatusSchema,
  stage: ResearchStageSchema,
  vendorName: z.string().min(1),
  officialWebsite: z.string().optional(),
  country: z.string().min(1),
  analysisRegion: z.string().min(1),
  categories: z.array(z.string()),
  knownBrands: z.array(z.string()),
  knownCompetitors: z.array(z.string()),
  prioritySources: z.array(z.string()),
  researchGoal: z.string().optional(),
  additionalContext: z.string().optional(),
  initiatorName: z.string().min(1),
  initiatorEmail: z.string().email(),
  depth: ResearchDepthSchema,
  result: ResearchResultSchema.nullable(),
  failureReason: z.string().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  completedAt: z.string().datetime().nullable(),
});

export type ResearchStatus = z.infer<typeof ResearchStatusSchema>;
export type ResearchStage = z.infer<typeof ResearchStageSchema>;
export type Recommendation = z.infer<typeof RecommendationSchema>;
export type ResearchDepth = z.infer<typeof ResearchDepthSchema>;
export type ResearchScores = z.infer<typeof ResearchScoresSchema>;
export type ResearchResult = z.infer<typeof ResearchResultSchema>;
export type CreateResearchInput = z.infer<typeof CreateResearchSchema>;
export type CreateResearchRequest = CreateResearchInput;
export type ResearchRecord = z.infer<typeof ResearchRecordSchema>;
export type ResearchPublicView = z.infer<typeof ResearchPublicViewSchema>;
export type StatusLabelKey = ResearchStatus;
export type StageLabelKey = ResearchStage;
