import OpenAI from 'openai';
import { env } from '../config/env.js';
import { AppError } from '../lib/AppError.js';
import type { AnalysisInput, AnalysisProvider } from './AnalysisProvider.js';
import { AnalysisPromptBuilder } from './AnalysisPromptBuilder.js';
import { AnalysisValidator } from './AnalysisValidator.js';

const RESEARCH_RESULT_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'executiveSummary',
    'recommendation',
    'confidence',
    'strengths',
    'risks',
    'missingInfo',
    'scores',
    'reportConfirmed',
  ],
  properties: {
    executiveSummary: { type: 'string' },
    recommendation: { type: 'string', enum: ['go', 'conditional', 'no_go'] },
    confidence: { type: 'integer', minimum: 1, maximum: 5 },
    strengths: { type: 'array', items: { type: 'string' } },
    risks: { type: 'array', items: { type: 'string' } },
    missingInfo: { type: 'array', items: { type: 'string' } },
    scores: {
      type: 'object',
      additionalProperties: false,
      required: ['reliability', 'marketPresence', 'productFit', 'financialSignals', 'riskFlags'],
      properties: {
        reliability: { type: 'integer', minimum: 1, maximum: 5 },
        marketPresence: { type: 'integer', minimum: 1, maximum: 5 },
        productFit: { type: 'integer', minimum: 1, maximum: 5 },
        financialSignals: { type: 'integer', minimum: 1, maximum: 5 },
        riskFlags: { type: 'integer', minimum: 1, maximum: 5 },
      },
    },
    reportConfirmed: { type: 'boolean' },
  },
} as const;

export class OpenAIAnalysisProvider implements AnalysisProvider {
  private readonly client: OpenAI;
  private readonly prompts = new AnalysisPromptBuilder();
  private readonly validator = new AnalysisValidator();

  constructor() {
    if (!env.OPENAI_API_KEY) {
      throw new AppError('ANALYSIS_MISCONFIGURED', 'OpenAI API не настроен', 503, { retryable: false });
    }
    this.client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  }

  async analyze(input: AnalysisInput) {
    try {
      const completion = await this.client.chat.completions.create({
        model: env.OPENAI_MODEL,
        // store:false — do not persist prompts/completions in OpenAI storage when supported
        messages: [
          { role: 'system', content: this.prompts.buildSystemPrompt() },
          { role: 'user', content: this.prompts.buildUserPrompt(input) },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'research_result',
            strict: true,
            schema: RESEARCH_RESULT_JSON_SCHEMA,
          },
        },
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new AppError('ANALYSIS_FAILED', 'Пустой ответ анализа', 502, { retryable: true });
      }
      const raw = JSON.parse(content) as unknown;
      return this.validator.validate(raw);
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('ANALYSIS_FAILED', 'Ошибка анализа', 502, { retryable: true, cause: err });
    }
  }
}
