import type { ResearchRecord } from '../repositories/ResearchRepository.js';
import { SEARCH_DIRECTIONS_MAX, SEARCH_DIRECTIONS_MIN } from '../config/research-limits.js';

export interface SearchQuery {
  direction: string;
  query: string;
}

/** Only search-relevant fields — never dump full form context to search API. */
export class SearchQueryBuilder {
  build(record: ResearchRecord): SearchQuery[] {
    const vendor = record.vendorName;
    const region = record.analysisRegion;
    const cats = record.categories.slice(0, 3).join(', ');
    const brands = record.knownBrands.slice(0, 3).join(', ');
    const competitors = record.knownCompetitors.slice(0, 3).join(', ');
    const site = record.officialWebsite ? ` site:${record.officialWebsite.replace(/^https?:\/\//, '')}` : '';

    const directions: SearchQuery[] = [
      { direction: 'company_overview', query: `${vendor} компания официальный сайт ${region}${site}` },
      { direction: 'products', query: `${vendor} продукты услуги ${cats} ${region}` },
      { direction: 'reviews', query: `${vendor} отзывы клиентов репутация` },
      { direction: 'competitors', query: `${vendor} конкуренты ${competitors || cats}` },
      { direction: 'news', query: `${vendor} новости ${region} 2024 2025` },
      { direction: 'partnerships', query: `${vendor} партнёры дистрибьюторы ${brands || cats}` },
      { direction: 'risks', query: `${vendor} риски санкции судебные дела` },
      { direction: 'market', query: `рынок ${cats} ${region} вендоры` },
    ];

    if (record.prioritySources.length > 0) {
      directions.push({
        direction: 'priority_sources',
        query: `${vendor} ${record.prioritySources.slice(0, 2).join(' ')}`,
      });
    }

    if (record.researchGoal) {
      directions.push({
        direction: 'goal_focus',
        query: `${vendor} ${record.researchGoal}`.slice(0, 200),
      });
    }

    const capped = directions.slice(0, SEARCH_DIRECTIONS_MAX);
    if (capped.length < SEARCH_DIRECTIONS_MIN) {
      while (capped.length < SEARCH_DIRECTIONS_MIN) {
        capped.push({
          direction: `extra_${capped.length}`,
          query: `${vendor} поставщик ${region} ${cats}`,
        });
      }
    }
    return capped;
  }
}
