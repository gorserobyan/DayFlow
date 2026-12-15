import type { NewsCategory } from '@/types';

export const NEWS_CATEGORY_STYLES: Record<NewsCategory, { label: string; cover: string; chip: string }> = {
  technology: { label: 'Technology', cover: 'from-indigo-500 to-violet-500', chip: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
  business: { label: 'Business', cover: 'from-amber-400 to-orange-500', chip: 'bg-amber-50 text-amber-800 ring-amber-200' },
  science: { label: 'Science', cover: 'from-sky-400 to-cyan-500', chip: 'bg-sky-50 text-sky-700 ring-sky-200' },
  health: { label: 'Health', cover: 'from-emerald-400 to-teal-500', chip: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  sports: { label: 'Sports', cover: 'from-rose-400 to-pink-500', chip: 'bg-rose-50 text-rose-700 ring-rose-200' },
  world: { label: 'World', cover: 'from-slate-500 to-zinc-700', chip: 'bg-slate-100 text-slate-700 ring-slate-200' },
  culture: { label: 'Culture', cover: 'from-fuchsia-400 to-purple-500', chip: 'bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200' },
};
