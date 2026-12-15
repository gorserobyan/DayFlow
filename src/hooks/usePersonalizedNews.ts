import { useMemo } from 'react';
import type { NewsArticle, NewsSort } from '@/types';
import { sortArticles } from '@/services/news';
import { useAdaptiveStore, useNewsStore } from '@/store';

/** Articles ordered by the adaptive ranking (or by date). */
export function useSortedNews(sort: NewsSort = 'for-you'): NewsArticle[] {
  const articles = useNewsStore((s) => s.articles);
  const readIds = useNewsStore((s) => s.readIds);
  const adaptive = useAdaptiveStore((s) => s.adaptive);
  return useMemo(() => sortArticles(articles, sort, adaptive, new Set(readIds)), [articles, sort, adaptive, readIds]);
}
