import type { ResearchResult } from '../../shared/types/index.js';
import type { AnalysisInput, AnalysisProvider } from './AnalysisProvider.js';

/** Stable fixtures for mock mode — vendor name suffixes drive outcome. */
export class MockAnalysisProvider implements AnalysisProvider {
  async analyze(input: AnalysisInput): Promise<ResearchResult> {
    const name = input.record.vendorName.toLowerCase();

    if (name.includes('fail') || name.includes('ошибк')) {
      throw new Error('Mock analysis forced failure');
    }

    if (name.includes('review') || name.includes('проверк')) {
      return {
        executiveSummary: `Предварительная оценка вендора «${input.record.vendorName}» требует ручной проверки из‑за противоречивых сигналов в открытых источниках.`,
        recommendation: 'conditional',
        confidence: 2,
        strengths: ['Есть публичное присутствие', 'Категория соответствует запросу'],
        risks: ['Противоречивые данные', 'Недостаточно финансовых сигналов'],
        missingInfo: ['Актуальная отчётность', 'Подтверждённые кейсы в регионе'],
        scores: {
          reliability: 3,
          marketPresence: 3,
          productFit: 3,
          financialSignals: 2,
          riskFlags: 3,
        },
        reportConfirmed: true,
      };
    }

    return {
      executiveSummary: `Вендор «${input.record.vendorName}» выглядит релевантным для категорий ${input.record.categories.join(', ')} в регионе ${input.record.analysisRegion}. По открытым источникам (${input.sources.length} шт.) сформирована предварительная оценка.`,
      recommendation: 'go',
      confidence: 4,
      strengths: [
        'Соответствие запрошенным категориям',
        'Публичные упоминания и присутствие в регионе',
        'Понятный профиль продуктов/услуг',
      ],
      risks: [
        'Ограниченный объём независимых отзывов',
        'Требуется проверка коммерческих условий',
      ],
      missingInfo: ['Детали SLA и поддержки', 'Актуальный прайс-лист'],
      scores: {
        reliability: 4,
        marketPresence: 4,
        productFit: 4,
        financialSignals: 3,
        riskFlags: 2,
      },
      reportConfirmed: true,
    };
  }
}
