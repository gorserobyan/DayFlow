import type { EventCategory } from '@/types';

/** Static class strings (so Tailwind can detect them) for each event category. */
export const EVENT_CATEGORY_STYLES: Record<EventCategory, { label: string; dot: string; chip: string; block: string }> = {
  work: { label: 'Work', dot: 'bg-indigo-500', chip: 'bg-indigo-50 text-indigo-700', block: 'bg-indigo-50 border-indigo-500 text-indigo-900' },
  personal: { label: 'Personal', dot: 'bg-amber-500', chip: 'bg-amber-50 text-amber-800', block: 'bg-amber-50 border-amber-500 text-amber-900' },
  health: { label: 'Health', dot: 'bg-emerald-500', chip: 'bg-emerald-50 text-emerald-700', block: 'bg-emerald-50 border-emerald-500 text-emerald-900' },
  social: { label: 'Social', dot: 'bg-rose-500', chip: 'bg-rose-50 text-rose-700', block: 'bg-rose-50 border-rose-500 text-rose-900' },
  learning: { label: 'Learning', dot: 'bg-sky-500', chip: 'bg-sky-50 text-sky-700', block: 'bg-sky-50 border-sky-500 text-sky-900' },
  other: { label: 'Other', dot: 'bg-zinc-400', chip: 'bg-zinc-100 text-zinc-700', block: 'bg-zinc-50 border-zinc-400 text-zinc-800' },
};
