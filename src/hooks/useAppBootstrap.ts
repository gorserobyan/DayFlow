import { useEffect } from 'react';
import { useAdaptiveStore, useHabitStore, useNewsStore } from '@/store';
import { useToday } from './useNow';

/** One-time app start-up work: load news and evaluate missed habits (again when the day changes). */
export function useAppBootstrap(): void {
  const today = useToday();
  const loadArticles = useNewsStore((s) => s.loadArticles);

  useEffect(() => {
    void loadArticles();
  }, [loadArticles]);

  useEffect(() => {
    useAdaptiveStore.getState().evaluateMissedHabits(useHabitStore.getState().habits);
  }, [today]);
}
