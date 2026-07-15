import type { NormalizedSource } from './SourceNormalizer.js';

export type SourceClass =
  | 'official'
  | 'news'
  | 'review'
  | 'marketplace'
  | 'social'
  | 'other';

export interface ClassifiedSource extends NormalizedSource {
  classification: SourceClass;
}

const NEWS_HINTS = ['news', 'новост', 'rbc', 'kommersant', 'vedomosti', 'forbes', 'interfax'];
const REVIEW_HINTS = ['review', 'отзыв', 'irecommend', 'otzovik', 'trustpilot'];
const MARKET_HINTS = ['market', 'магазин', 'wildberries', 'ozon', 'amazon', 'catalog'];
const SOCIAL_HINTS = ['facebook', 'linkedin', 'vk.com', 't.me', 'twitter', 'x.com', 'instagram'];

export class SourceClassifier {
  classify(sources: NormalizedSource[], officialWebsite?: string): ClassifiedSource[] {
    let officialHost = '';
    if (officialWebsite) {
      try {
        officialHost = new URL(
          officialWebsite.startsWith('http') ? officialWebsite : `https://${officialWebsite}`,
        ).hostname.replace(/^www\./, '');
      } catch {
        officialHost = '';
      }
    }

    return sources.map((s) => {
      const host = s.domain.replace(/^www\./, '').toLowerCase();
      const blob = `${host} ${s.title} ${s.url}`.toLowerCase();

      let classification: SourceClass = 'other';
      if (officialHost && (host === officialHost || host.endsWith(`.${officialHost}`))) {
        classification = 'official';
      } else if (NEWS_HINTS.some((h) => blob.includes(h))) {
        classification = 'news';
      } else if (REVIEW_HINTS.some((h) => blob.includes(h))) {
        classification = 'review';
      } else if (MARKET_HINTS.some((h) => blob.includes(h))) {
        classification = 'marketplace';
      } else if (SOCIAL_HINTS.some((h) => blob.includes(h))) {
        classification = 'social';
      }

      return { ...s, classification };
    });
  }
}
