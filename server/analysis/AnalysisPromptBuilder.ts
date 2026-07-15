import { VENDOR_EVALUATION_CRITERIA } from '../../config/vendor-evaluation-criteria.js';
import type { AnalysisInput } from './AnalysisProvider.js';
import { env } from '../config/env.js';

export class AnalysisPromptBuilder {
  buildSystemPrompt(): string {
    const criteria = VENDOR_EVALUATION_CRITERIA.map(
      (c) => `- ${c.id} (${c.labelRu}): ${c.descriptionRu}${c.inverted ? ' [5=высокий риск]' : ''}`,
    ).join('\n');

    return [
      'Ты аналитик предварительной оценки вендоров для отдела продаж.',
      'Отвечай строго структурированным JSON по схеме ResearchResult.',
      'Пиши executiveSummary, strengths, risks, missingInfo на русском языке.',
      'Не выдумывай факты без опоры на источники; отмечай пробелы в missingInfo.',
      `PROMPT_VERSION=${env.PROMPT_VERSION} SCHEMA_VERSION=${env.SCHEMA_VERSION}`,
      'Критерии оценки (1-5):',
      criteria,
    ].join('\n');
  }

  buildUserPrompt(input: AnalysisInput): string {
    const { record, sources } = input;
    const sourceLines = sources
      .slice(0, 40)
      .map((s, i) => `[${i + 1}] (${s.classification}) ${s.title} | ${s.url}\n${s.snippet}`)
      .join('\n\n');

    return [
      `Вендор: ${record.vendorName}`,
      `Сайт: ${record.officialWebsite ?? 'не указан'}`,
      `Страна: ${record.country}`,
      `Регион анализа: ${record.analysisRegion}`,
      `Категории: ${record.categories.join(', ')}`,
      `Известные бренды: ${record.knownBrands.join(', ') || '—'}`,
      `Конкуренты: ${record.knownCompetitors.join(', ') || '—'}`,
      `Цель: ${record.researchGoal || '—'}`,
      `Доп. контекст: ${record.additionalContext || '—'}`,
      `Глубина: ${record.depth}`,
      '',
      'Источники:',
      sourceLines || 'Источники отсутствуют',
    ].join('\n');
  }
}
