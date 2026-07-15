export interface SearchResultItem {
  title: string;
  url: string;
  snippet: string;
  publishedAt?: string;
}

export interface SearchQueryResult {
  query: string;
  direction: string;
  results: SearchResultItem[];
}

export interface SearchProvider {
  search(queries: Array<{ direction: string; query: string }>): Promise<SearchQueryResult[]>;
}
