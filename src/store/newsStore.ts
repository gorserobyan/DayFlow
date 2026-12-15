import { create } from 'zustand';
import type { NewsArticle } from '@/types';
import { newsProvider, type NewsProvider } from '@/services/news';
import { loadValue, parseNewsState, STORAGE_KEYS } from '@/services/storage';
import { useAdaptiveStore } from './adaptiveStore';
import { persistSlice } from './persist';

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

interface NewsStore {
  articles: NewsArticle[];
  status: LoadStatus;
  error: string | null;
  bookmarks: string[];
  readIds: string[];
  loadArticles: (provider?: NewsProvider) => Promise<void>;
  toggleBookmark: (article: NewsArticle) => void;
  markRead: (article: NewsArticle) => void;
  markUnread: (articleId: string) => void;
  hydrate: () => void;
}

const load = () => loadValue(STORAGE_KEYS.news, parseNewsState, () => ({ bookmarks: [], readIds: [] }));

export const useNewsStore = create<NewsStore>()((set, get) => ({
  articles: [],
  status: 'idle',
  error: null,
  ...load(),

  loadArticles: async (provider = newsProvider) => {
    if (get().status === 'loading') return;
    set({ status: 'loading', error: null });
    try {
      const articles = await provider.fetchArticles();
      set({ articles, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: error instanceof Error ? error.message : 'Failed to load news' });
    }
  },

  toggleBookmark: (article) => {
    const saved = get().bookmarks.includes(article.id);
    set((s) => ({ bookmarks: saved ? s.bookmarks.filter((id) => id !== article.id) : [...s.bookmarks, article.id] }));
    if (!saved) {
      useAdaptiveStore.getState().track({ type: 'news_bookmarked', articleId: article.id, category: article.category });
    }
  },

  markRead: (article) => {
    if (get().readIds.includes(article.id)) return;
    set((s) => ({ readIds: [...s.readIds, article.id] }));
    useAdaptiveStore.getState().track({ type: 'news_read', articleId: article.id, category: article.category });
  },

  markUnread: (articleId) => set((s) => ({ readIds: s.readIds.filter((id) => id !== articleId) })),

  hydrate: () => set(load()),
}));

persistSlice(useNewsStore, STORAGE_KEYS.news, (s) => ({ bookmarks: s.bookmarks, readIds: s.readIds }));
