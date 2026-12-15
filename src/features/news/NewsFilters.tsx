import { Search } from 'lucide-react';
import { NEWS_CATEGORIES, type NewsSort } from '@/types';
import type { NewsFilter } from '@/services/news';
import { SegmentedControl } from '@/components/common';
import { cn } from '@/utils/cn';
import { NEWS_CATEGORY_STYLES } from './newsStyles';

interface NewsFiltersProps {
  filter: NewsFilter;
  sort: NewsSort;
  onFilterChange: (changes: Partial<NewsFilter>) => void;
  onSortChange: (sort: NewsSort) => void;
}

const chip = (active: boolean) =>
  cn(
    'h-8 shrink-0 rounded-full px-3 text-[13px] font-medium transition',
    active ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-600 ring-1 ring-inset ring-zinc-200 hover:bg-zinc-50',
  );

export function NewsFilters({ filter, sort, onFilterChange, onSortChange }: NewsFiltersProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search news</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={filter.query}
            onChange={(e) => onFilterChange({ query: e.target.value })}
            placeholder="Search headlines, sources, authors…"
            className="h-10 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm shadow-sm placeholder:text-zinc-400 focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          />
        </label>
        <SegmentedControl
          label="Sort articles"
          value={sort}
          onChange={onSortChange}
          options={[
            { value: 'for-you', label: 'For you' },
            { value: 'latest', label: 'Latest' },
          ]}
        />
      </div>
      <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 scrollbar-thin" role="toolbar" aria-label="Filter by category">
        <button type="button" className={chip(filter.category === 'all')} aria-pressed={filter.category === 'all'} onClick={() => onFilterChange({ category: 'all' })}>
          All
        </button>
        {NEWS_CATEGORIES.map((c) => (
          <button key={c} type="button" className={chip(filter.category === c)} aria-pressed={filter.category === c} onClick={() => onFilterChange({ category: c })}>
            {NEWS_CATEGORY_STYLES[c].label}
          </button>
        ))}
        <span className="mx-1 h-5 w-px shrink-0 bg-zinc-200" />
        <button type="button" className={chip(filter.savedOnly)} aria-pressed={filter.savedOnly} onClick={() => onFilterChange({ savedOnly: !filter.savedOnly })}>
          Saved
        </button>
        <button type="button" className={chip(filter.unreadOnly)} aria-pressed={filter.unreadOnly} onClick={() => onFilterChange({ unreadOnly: !filter.unreadOnly })}>
          Unread
        </button>
      </div>
    </div>
  );
}
