import type { Recommendation, ResearchScores, ResearchStage, ResearchStatus } from '../schemas/research.js';
import {
  RECOMMENDATION_LABELS,
  RESEARCH_STAGE_LABELS,
  RESEARCH_STATUS_LABELS,
  SCORE_LABELS,
} from '../schemas/research.js';

export { RECOMMENDATION_LABELS, SCORE_LABELS, RESEARCH_STATUS_LABELS, RESEARCH_STAGE_LABELS };

export const researchStatusLabels: Record<ResearchStatus, string> = {
  queued: 'В очереди',
  processing: 'В обработке',
  review_required: 'Требуется проверка',
  completed: 'Завершено',
  failed: 'Ошибка',
  cancelled: 'Отменено',
};

export const researchStageLabels: Record<ResearchStage, string> = {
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
};

export function getResearchStatusLabel(status: ResearchStatus): string {
  return researchStatusLabels[status] ?? RESEARCH_STATUS_LABELS[status];
}

export function getResearchStageLabel(stage: ResearchStage): string {
  return researchStageLabels[stage] ?? RESEARCH_STAGE_LABELS[stage];
}

export function getRecommendationLabel(recommendation: Recommendation): string {
  return RECOMMENDATION_LABELS[recommendation];
}

export function getScoreLabel(key: keyof ResearchScores): string {
  return SCORE_LABELS[key];
}
