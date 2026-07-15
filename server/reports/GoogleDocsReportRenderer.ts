import type { ResearchRecord } from '../repositories/ResearchRepository.js';
import type { ResearchResult } from '../../shared/types/index.js';
import { RECOMMENDATION_LABELS, SCORE_LABELS } from '../../shared/types/research-status.js';

export class GoogleDocsReportRenderer {
  render(record: ResearchRecord, result: ResearchResult): string {
    const scores = Object.entries(result.scores)
      .map(([k, v]) => {
        const label = SCORE_LABELS[k as keyof typeof SCORE_LABELS] ?? k;
        return `- ${label}: ${v}/5`;
      })
      .join('\n');

    return [
      `Отчёт: ${record.displayId}`,
      `Вендор: ${record.vendorName}`,
      `Инициатор: ${record.initiatorName} <${record.initiatorEmail}>`,
      `Дата: ${record.createdAt}`,
      '',
      'Краткое резюме',
      result.executiveSummary,
      '',
      `Рекомендация: ${RECOMMENDATION_LABELS[result.recommendation]}`,
      `Уверенность: ${result.confidence}/5`,
      '',
      'Оценки',
      scores,
      '',
      'Сильные стороны',
      ...result.strengths.map((s) => `• ${s}`),
      '',
      'Риски',
      ...result.risks.map((s) => `• ${s}`),
      '',
      'Недостающая информация',
      ...(result.missingInfo.length ? result.missingInfo.map((s) => `• ${s}`) : ['• —']),
    ].join('\n');
  }
}
