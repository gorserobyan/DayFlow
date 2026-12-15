import { Link } from 'react-router';
import { Newspaper } from 'lucide-react';
import { useSortedNews } from '@/hooks/usePersonalizedNews';
import { useNewsStore } from '@/store';
import { Card, CardHeader, EmptyState } from '@/components/common';
import { NEWS_CATEGORY_STYLES } from '@/features/news/newsStyles';
import { timeAgo } from '@/features/news/NewsCard';
import { cn } from '@/utils/cn';

export function LatestNewsCard({ limit = 5 }: { limit?: number }) {
  const articles = useSortedNews('for-you').slice(0, limit);
  const status = useNewsStore((s) => s.status);
  const readIds = useNewsStore((s) => s.readIds);

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Top headlines for you"
        subtitle="Personalised by your reading"
        icon={<Newspaper className="size-4" />}
        action={
          <Link to="/news" className="text-[13px] font-medium text-indigo-600 hover:text-indigo-700">
            All news
          </Link>
        }
      />
      <ul className="flex flex-col px-3 pb-3 pt-2">
        {status !== 'ready' && status !== 'error'
          ? Array.from({ length: 4 }, (_, i) => <li key={i} className="m-2 h-10 animate-pulse rounded-lg bg-zinc-100" />)
          : articles.length === 0
            ? <EmptyState compact icon={<Newspaper className="size-5" />} title="No headlines available" description="Check back later for fresh stories." />
            : articles.map((a) => {
                const style = NEWS_CATEGORY_STYLES[a.category];
                const read = readIds.includes(a.id);
                return (
                  <li key={a.id}>
                    <Link to={`/news?category=${a.category}`} className="flex gap-3 rounded-xl p-2 hover:bg-zinc-50">
                      <span className={cn('mt-0.5 size-8 shrink-0 rounded-lg bg-gradient-to-br', style.cover)} aria-hidden />
                      <div className="min-w-0">
                        <p className={cn('line-clamp-2 text-sm font-medium leading-snug', read ? 'text-zinc-500' : 'text-zinc-900')}>{a.title}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {style.label} · {timeAgo(a.publishedAt)}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
      </ul>
    </Card>
  );
}
