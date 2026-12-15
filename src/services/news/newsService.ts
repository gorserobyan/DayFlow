import type { AdaptiveState, NewsArticle, NewsCategory, NewsSort } from '@/types';
import { MOCK_ARTICLE_SEEDS } from '@/data/mockNews';
import { relativeAffinity } from '@/services/adaptive';

/**
 * Abstraction over a news source. The app only depends on this interface, so a
 * real API (e.g. NewsAPI, GNews, an RSS proxy) can be plugged in by implementing it.
 */
export interface NewsProvider {
  readonly name: string;
  readonly isMock: boolean;
  fetchArticles(): Promise<NewsArticle[]>;
}

/** Serves bundled, fictional articles. Timestamps are relative to `now` so the feed looks current. */
export class MockNewsProvider implements NewsProvider {
  readonly name = 'DayFlow demo feed';
  readonly isMock = true;

  constructor(
    private readonly now: () => Date = () => new Date(),
    private readonly latencyMs = 250,
  ) {}

  async fetchArticles(): Promise<NewsArticle[]> {
    if (this.latencyMs > 0) await new Promise((r) => setTimeout(r, this.latencyMs));
    const now = this.now().getTime();
    return MOCK_ARTICLE_SEEDS.map(({ hoursAgo, ...seed }) => ({
      ...seed,
      publishedAt: new Date(now - hoursAgo * 3_600_000).toISOString(),
    }));
  }
}

export const newsProvider: NewsProvider = new MockNewsProvider();

export interface NewsFilter {
  query: string;
  category: NewsCategory | 'all';
  savedOnly: boolean;
  unreadOnly: boolean;
}

export function filterArticles(
  articles: NewsArticle[],
  filter: NewsFilter,
  bookmarks: ReadonlySet<string>,
  readIds: ReadonlySet<string>,
): NewsArticle[] {
  const q = filter.query.trim().toLowerCase();
  return articles.filter(
    (a) =>
      (filter.category === 'all' || a.category === filter.category) &&
      (!filter.savedOnly || bookmarks.has(a.id)) &&
      (!filter.unreadOnly || !readIds.has(a.id)) &&
      (!q || [a.title, a.summary, a.source, a.author].some((field) => field.toLowerCase().includes(q))),
  );
}

/**
 * Personalised relevance: recency decays over ~2 days, then is boosted by the
 * user's learned category affinity scaled by `preferredCategoryWeight`.
 * Already-read articles are pushed down.
 */
export function scoreArticle(article: NewsArticle, state: AdaptiveState, readIds: ReadonlySet<string>, now: Date): number {
  const ageHours = Math.max(0, (now.getTime() - new Date(article.publishedAt).getTime()) / 3_600_000);
  const recency = Math.exp(-ageHours / 48);
  const affinityBoost = (relativeAffinity(state, article.category) - 1) * state.weights.preferredCategoryWeight;
  const readPenalty = readIds.has(article.id) ? 0.5 : 1;
  return (recency + Math.max(-0.5, affinityBoost)) * readPenalty;
}

export function sortArticles(
  articles: NewsArticle[],
  sort: NewsSort,
  state: AdaptiveState,
  readIds: ReadonlySet<string>,
  now: Date = new Date(),
): NewsArticle[] {
  const copy = [...articles];
  if (sort === 'latest') return copy.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return copy.sort((a, b) => scoreArticle(b, state, readIds, now) - scoreArticle(a, state, readIds, now));
}
