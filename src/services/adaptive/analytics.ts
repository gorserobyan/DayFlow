import { format, getDay } from 'date-fns';
import type { BehaviorStats, Habit, InteractionRecord, NewsCategory } from '@/types';
import { countCompletionsBetween, getWeeklyCompletionRate } from '@/services/habits';
import { fromDateKey, shiftDateKey } from '@/utils/date';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export interface ProductiveDay {
  /** 0 = Sunday … 6 = Saturday */
  weekday: number;
  name: string;
  completions: number;
  share: number;
  totalCompletions: number;
}

/** Habit completions per weekday over the last `days` days (index 0 = Sunday). */
export function completionsByWeekday(habits: Habit[], today: string, days = 28): number[] {
  const start = shiftDateKey(today, -(days - 1));
  const counts = Array<number>(7).fill(0);
  for (const habit of habits) {
    for (const day of habit.completions) {
      if (day >= start && day <= today) counts[getDay(fromDateKey(day))] += 1;
    }
  }
  return counts;
}

/** The weekday with the most completions, or null when there is too little data to tell. */
export function findMostProductiveDay(habits: Habit[], today: string, minCompletions = 5): ProductiveDay | null {
  const counts = completionsByWeekday(habits, today);
  const total = counts.reduce((a, b) => a + b, 0);
  if (total < minCompletions) return null;
  const max = Math.max(...counts);
  const weekday = counts.indexOf(max);
  // Require a meaningful lead over an even distribution.
  if (max / total < 1 / 7 + 0.01) return null;
  return { weekday, name: WEEKDAYS[weekday], completions: max, share: max / total, totalCompletions: total };
}

export function computeBehaviorStats(habits: Habit[], history: InteractionRecord[], today: string): BehaviorStats {
  const readsByCategory: Partial<Record<NewsCategory, number>> = {};
  let accepted = 0;
  let dismissed = 0;
  let ignored = 0;
  let misses = 0;
  for (const item of history) {
    if (item.type === 'news_read') readsByCategory[item.category] = (readsByCategory[item.category] ?? 0) + 1;
    else if (item.type === 'recommendation_accepted') accepted += 1;
    else if (item.type === 'recommendation_dismissed') dismissed += 1;
    else if (item.type === 'recommendation_ignored') ignored += 1;
    else if (item.type === 'habit_missed') misses += 1;
  }
  const topCategory =
    (Object.entries(readsByCategory) as [NewsCategory, number][]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const responses = accepted + dismissed + ignored;
  const counts = completionsByWeekday(habits, today);
  const productive = findMostProductiveDay(habits, today);

  return {
    totalCompletions: habits.reduce((sum, h) => sum + h.completions.length, 0),
    completionsLast7: habits.reduce((sum, h) => sum + countCompletionsBetween(h, shiftDateKey(today, -6), today), 0),
    completionRateLast7: getWeeklyCompletionRate(habits, today),
    missesRecorded: misses,
    mostProductiveDay: productive?.name ?? null,
    completionsByWeekday: counts.map((completions, i) => ({
      day: format(new Date(2024, 0, 7 + i), 'EEE'),
      completions,
    })),
    readsByCategory,
    topCategory,
    recommendationsAccepted: accepted,
    recommendationsDismissed: dismissed,
    recommendationsIgnored: ignored,
    acceptanceRate: responses ? Math.round((accepted / responses) * 100) : null,
  };
}
