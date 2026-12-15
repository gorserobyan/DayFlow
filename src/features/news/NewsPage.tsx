import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Info, Newspaper, RefreshCw } from 'lucide-react';
import type { NewsArticle, NewsSort } from '@/types';
import { filterArticles, newsProvider, type NewsFilter } from '@/services/news';
import { isNewsCategory } from '@/services/storage';
import { useSortedNews } from '@/hooks/usePersonalizedNews';
import { useNewsStore } from '@/store';
import { Button, Card, EmptyState, PageHeader } from '@/components/common';
import { ArticleModal } from './ArticleModal';
import { NewsCard } from './NewsCard';
import { NewsFilters } from './NewsFilters';
import { useNewsActions } from './useNewsActions';

export function NewsPage() {
  const [params] = useSearchParams();
  const initialCategory = params.get('category');
  const [filter, setFilter] = useState<NewsFilter>({
    query: '',
    category: isNewsCategory(initialCategory) ? initialCategory : 'all',
    savedOnly: false,
    unreadOnly: false,
  });
  const [sort, setSort] = useState<NewsSort>('for-you');
  const [openId, setOpenId] = useState<string | null>(null);

  const status = useNewsStore((s) => s.status);
  const error = useNewsStore((s) => s.error);
  const loadArticles = useNewsStore((s) => s.loadArticles);
  const sorted = useSortedNews(sort);
  const { saved, read, toggleBookmark, markRead, toggleRead } = useNewsActions();
  const visible = useMemo(() => filterArticles(sorted, filter, saved, read), [sorted, filter, saved, read]);
  const openArticle = sorted.find((a) => a.id === openId) ?? null;

  const open = (article: NewsArticle) => {
    markRead(article);
    setOpenId(article.id);
  };

  return (
    <>
      <PageHeader
        title="News"
        description={`${read.size} read · ${saved.size} saved · ranked by what you read most`}
      />
      {newsProvider.isMock && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[13px] text-amber-900">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>
            <strong className="font-semibold">Demo feed:</strong> these are fictional mock articles bundled with the app, so no API key is needed.
          </p>
        </div>
      )}
      <NewsFilters filter={filter} sort={sort} onFilterChange={(c) => setFilter((f) => ({ ...f, ...c }))} onSortChange={setSort} />

      <div className="mt-5">
        {status === 'loading' || status === 'idle' ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading news">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-2xl bg-zinc-200/60" />
            ))}
          </div>
        ) : status === 'error' ? (
          <Card>
            <EmptyState
              icon={<Newspaper className="size-5" />}
              title="Couldn't load news"
              description={error ?? undefined}
              action={
                <Button variant="secondary" icon={<RefreshCw className="size-4" />} onClick={() => void loadArticles()}>
                  Try again
                </Button>
              }
            />
          </Card>
        ) : visible.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Newspaper className="size-5" />}
              title={filter.savedOnly ? 'No saved articles' : 'No articles match'}
              description={filter.savedOnly ? 'Tap the bookmark icon on any story to save it for later.' : 'Try a different search or category.'}
              action={
                <Button variant="secondary" onClick={() => setFilter({ query: '', category: 'all', savedOnly: false, unreadOnly: false })}>
                  Clear filters
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((a) => (
              <NewsCard key={a.id} article={a} saved={saved.has(a.id)} read={read.has(a.id)} onOpen={open} onToggleSaved={toggleBookmark} onToggleRead={toggleRead} />
            ))}
          </div>
        )}
      </div>
      <ArticleModal article={openArticle} saved={openArticle ? saved.has(openArticle.id) : false} onClose={() => setOpenId(null)} onToggleSaved={toggleBookmark} />
    </>
  );
}
