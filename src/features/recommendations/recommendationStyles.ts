import { CalendarClock, Flame, Newspaper, PartyPopper, Sprout, type LucideIcon } from 'lucide-react';
import type { RecommendationType } from '@/types';

export const RECOMMENDATION_STYLES: Record<RecommendationType, { icon: LucideIcon; tone: string }> = {
  'habit-focus': { icon: Flame, tone: 'bg-orange-50 text-orange-600' },
  'habit-smaller-goal': { icon: Sprout, tone: 'bg-emerald-50 text-emerald-600' },
  'news-category': { icon: Newspaper, tone: 'bg-indigo-50 text-indigo-600' },
  'productive-day': { icon: CalendarClock, tone: 'bg-sky-50 text-sky-600' },
  'positive-feedback': { icon: PartyPopper, tone: 'bg-fuchsia-50 text-fuchsia-600' },
};
