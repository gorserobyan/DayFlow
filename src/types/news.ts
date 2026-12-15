export const NEWS_CATEGORIES = ['technology', 'business', 'science', 'health', 'sports', 'world', 'culture'] as const;
export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  body: string[];
  source: string;
  author: string;
  category: NewsCategory;
  publishedAt: string;
  readMinutes: number;
}

export type NewsSort = 'for-you' | 'latest';
