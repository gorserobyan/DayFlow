import { format } from 'date-fns';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import type { NewsArticle } from '@/types';
import { Badge, Button, Modal } from '@/components/common';
import { NEWS_CATEGORY_STYLES } from './newsStyles';

interface ArticleModalProps {
  article: NewsArticle | null;
  saved: boolean;
  onClose: () => void;
  onToggleSaved: (article: NewsArticle) => void;
}

export function ArticleModal({ article, saved, onClose, onToggleSaved }: ArticleModalProps) {
  if (!article) return null;
  const style = NEWS_CATEGORY_STYLES[article.category];
  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={article.title}
      description={`${article.source} · ${article.author} · ${format(new Date(article.publishedAt), 'MMM d, h:mm a')}`}
      footer={
        <>
          <Button variant="secondary" icon={saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />} onClick={() => onToggleSaved(article)}>
            {saved ? 'Saved' : 'Save for later'}
          </Button>
          <Button onClick={onClose}>Done</Button>
        </>
      }
    >
      <div className="flex items-center gap-2">
        <Badge className={style.chip}>{style.label}</Badge>
        <span className="text-xs text-muted">{article.readMinutes} min read</span>
      </div>
      <p className="mt-4 text-[15px] font-medium leading-relaxed text-zinc-800">{article.summary}</p>
      {article.body.map((p) => (
        <p key={p} className="mt-3 text-[15px] leading-relaxed text-zinc-600">
          {p}
        </p>
      ))}
      <p className="mt-6 rounded-lg bg-zinc-50 px-3 py-2 text-xs text-muted">This is a fictional demo article from DayFlow's bundled mock feed.</p>
    </Modal>
  );
}
