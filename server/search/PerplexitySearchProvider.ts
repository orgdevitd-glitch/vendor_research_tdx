import { env } from '../config/env.js';
import { AppError } from '../lib/AppError.js';
import { RESULTS_PER_QUERY } from '../config/research-limits.js';
import type { SearchProvider, SearchQueryResult, SearchResultItem } from './SearchProvider.js';
import { logger } from '../monitoring/logger.js';

interface PerplexityResponse {
  choices?: Array<{ message?: { content?: string } }>;
  citations?: string[];
}

export class PerplexitySearchProvider implements SearchProvider {
  async search(queries: Array<{ direction: string; query: string }>): Promise<SearchQueryResult[]> {
    if (!env.PERPLEXITY_API_KEY) {
      throw new AppError('SEARCH_MISCONFIGURED', 'Perplexity API не настроен', 503, { retryable: false });
    }

    const out: SearchQueryResult[] = [];
    for (const q of queries) {
      try {
        const res = await fetch(`${env.PERPLEXITY_BASE_URL}/chat/completions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.PERPLEXITY_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'sonar',
            messages: [
              {
                role: 'system',
                content:
                  'You are a research assistant. Return concise factual findings with source URLs when possible.',
              },
              { role: 'user', content: q.query },
            ],
          }),
        });

        if (!res.ok) {
          const text = await res.text();
          logger.warn({ status: res.status, text: text.slice(0, 200) }, 'Perplexity error');
          throw new AppError('SEARCH_FAILED', 'Ошибка поиска', 502, { retryable: res.status >= 500 });
        }

        const data = (await res.json()) as PerplexityResponse;
        const content = data.choices?.[0]?.message?.content ?? '';
        const citations = data.citations ?? [];
        const results: SearchResultItem[] = citations.slice(0, RESULTS_PER_QUERY).map((url, i) => ({
          title: `Источник ${i + 1}`,
          url,
          snippet: content.slice(i * 120, i * 120 + 120) || content.slice(0, 120),
        }));

        if (results.length === 0 && content) {
          results.push({
            title: q.direction,
            url: 'https://www.perplexity.ai',
            snippet: content.slice(0, 400),
          });
        }

        out.push({ query: q.query, direction: q.direction, results });
      } catch (err) {
        if (err instanceof AppError) throw err;
        throw new AppError('SEARCH_FAILED', 'Ошибка поиска', 502, { retryable: true, cause: err });
      }
    }
    return out;
  }
}
