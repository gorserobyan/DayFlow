import { useMemo } from 'react';
import type { Recommendation } from '@/types';
import { generateRecommendations } from '@/services/adaptive';
import { useAdaptiveStore, useHabitStore, useNewsStore } from '@/store';
import { useToday } from './useNow';

export function useRecommendations(limit?: number): Recommendation[] {
  const today = useToday();
  const habits = useHabitStore((s) => s.habits);
  const articles = useNewsStore((s) => s.articles);
  const readIds = useNewsStore((s) => s.readIds);
  const adaptive = useAdaptiveStore((s) => s.adaptive);

  return useMemo(
    () => generateRecommendations({ habits, articles, readIds: new Set(readIds), state: adaptive, today, limit }),
    [habits, articles, readIds, adaptive, today, limit],
  );
}
