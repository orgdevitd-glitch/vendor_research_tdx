import type { SearchResultItem } from './SearchProvider.js';
import { normalizeUrl } from '../../shared/schemas/common.js';

export interface NormalizedSource extends SearchResultItem {
  normalizedUrl: string;
  domain: string;
}

export class SourceNormalizer {
  normalize(items: SearchResultItem[]): NormalizedSource[] {
    return items.map((item) => {
      const normalizedUrl = normalizeUrl(item.url);
      let domain = '';
      try {
        domain = new URL(normalizedUrl.startsWith('http') ? normalizedUrl : `https://${normalizedUrl}`).hostname;
      } catch {
        domain = normalizedUrl;
      }
      return {
        ...item,
        title: item.title.trim(),
        snippet: item.snippet.trim(),
        url: item.url.trim(),
        normalizedUrl,
        domain,
      };
    });
  }
}
