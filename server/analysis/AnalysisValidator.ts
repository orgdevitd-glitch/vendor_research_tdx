import { ResearchResultSchema, type ResearchResult } from '../../shared/schemas/research.js';
import { AppError } from '../lib/AppError.js';

export class AnalysisValidator {
  validate(raw: unknown): ResearchResult {
    const parsed = ResearchResultSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError('ANALYSIS_VALIDATION_FAILED', 'Результат анализа не прошёл проверку', 422, {
        retryable: false,
        details: parsed.error.flatten(),
      });
    }
    return parsed.data;
  }
}
