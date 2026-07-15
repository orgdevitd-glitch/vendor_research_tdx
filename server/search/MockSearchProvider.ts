import type { SearchProvider, SearchQueryResult } from './SearchProvider.js';
import { RESULTS_PER_QUERY } from '../config/research-limits.js';

const FIXTURE_HOSTS = [
  'example-vendor.ru',
  'news.example.com',
  'reviews.example.com',
  'market.example.com',
  'partner.example.com',
];

export class MockSearchProvider implements SearchProvider {
  async search(queries: Array<{ direction: string; query: string }>): Promise<SearchQueryResult[]> {
    return queries.map((q, qi) => ({
      query: q.query,
      direction: q.direction,
      results: Array.from({ length: Math.min(5, RESULTS_PER_QUERY) }, (_, i) => {
        const host = FIXTURE_HOSTS[(qi + i) % FIXTURE_HOSTS.length]!;
        return {
          title: `${q.direction} — результат ${i + 1}`,
          url: `https://${host}/page-${qi}-${i}`,
          snippet: `Краткое описание по запросу «${q.query.slice(0, 60)}» (${i + 1}).`,
          publishedAt: '2025-06-01',
        };
      }),
    }));
  }
}
