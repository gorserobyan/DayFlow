import { useMemo } from 'react';
import { useNewsStore } from '@/store';
import type { NewsArticle } from '@/types';

/** Bookmark/read state as Sets plus the actions news UIs need. */
export function useNewsActions() {
  const bookmarks = useNewsStore((s) => s.bookmarks);
  const readIds = useNewsStore((s) => s.readIds);
  const toggleBookmark = useNewsStore((s) => s.toggleBookmark);
  const markRead = useNewsStore((s) => s.markRead);
  const markUnread = useNewsStore((s) => s.markUnread);

  return useMemo(() => {
    const saved = new Set(bookmarks);
    const read = new Set(readIds);
    return {
      saved,
      read,
      toggleBookmark,
      markRead,
      toggleRead: (a: NewsArticle) => (read.has(a.id) ? markUnread(a.id) : markRead(a)),
    };
  }, [bookmarks, readIds, toggleBookmark, markRead, markUnread]);
}
