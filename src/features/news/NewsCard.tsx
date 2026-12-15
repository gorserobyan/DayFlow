import { formatDistanceToNowStrict } from 'date-fns';
import { Bookmark, BookmarkCheck, Circle, CircleCheck, Clock } from 'lucide-react';
import type { NewsArticle } from '@/types';
import { Badge, Card, IconButton } from '@/components/common';
import { cn } from '@/utils/cn';
import { NEWS_CATEGORY_STYLES } from './newsStyles';

interface NewsCardProps {
  article: NewsArticle;
  saved: boolean;
  read: boolean;
  onOpen: (article: NewsArticle) => void;
  onToggleSaved: (article: NewsArticle) => void;
  onToggleRead: (article: NewsArticle) => void;
}

export function timeAgo(iso: string): string {
  return `${formatDistanceToNowStrict(new Date(iso))} ago`;
}

export function NewsCard({ article, saved, read, onOpen, onToggleSaved, onToggleRead }: NewsCardProps) {
  const style = NEWS_CATEGORY_STYLES[article.category];
  return (
    <Card className={cn('group flex flex-col overflow-hidden transition hover:shadow-pop', read && 'opacity-75')}>
      <button type="button" onClick={() => onOpen(article)} className="text-left">
        <div className={cn('relative h-24 bg-gradient-to-br', style.cover)}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
          {!read && <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-800">New</span>}
        </div>
        <div className="p-4 pb-2">
          <div className="flex items-center gap-2">
            <Badge className={style.chip}>{style.label}</Badge>
            <span className="truncate text-xs text-muted">{article.source}</span>
          </div>
          <h3 className={cn('mt-2 line-clamp-2 font-semibold leading-snug tracking-tight group-hover:text-indigo-700', read ? 'text-zinc-600' : 'text-zinc-900')}>
            {article.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-[13px] text-muted">{article.summary}</p>
        </div>
      </button>
      <div className="mt-auto flex items-center justify-between px-4 pb-3 pt-1">
        <span className="flex items-center gap-1 text-xs text-muted">
          <Clock className="size-3.5" /> {timeAgo(article.publishedAt)} · {article.readMinutes} min
        </span>
        <div className="flex">
          <IconButton size="sm" label={read ? 'Mark as unread' : 'Mark as read'} onClick={() => onToggleRead(article)} aria-pressed={read}>
            {read ? <CircleCheck className="size-4 text-emerald-600" /> : <Circle className="size-4" />}
          </IconButton>
          <IconButton size="sm" label={saved ? 'Remove bookmark' : 'Save article'} onClick={() => onToggleSaved(article)} aria-pressed={saved}>
            {saved ? <BookmarkCheck className="size-4 text-indigo-600" /> : <Bookmark className="size-4" />}
          </IconButton>
        </div>
      </div>
    </Card>
  );
}
