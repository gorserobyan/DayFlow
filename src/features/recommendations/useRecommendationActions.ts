import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import type { Recommendation } from '@/types';
import { isCompletedOn } from '@/services/habits';
import { useAdaptiveStore, useHabitStore } from '@/store';
import { todayKey } from '@/utils/date';

/** Executes a recommendation's action and reports the feedback to the adaptive engine. */
export function useRecommendationActions() {
  const navigate = useNavigate();
  const track = useAdaptiveStore((s) => s.track);

  const accept = useCallback(
    (rec: Recommendation) => {
      const { action } = rec;
      track({ type: 'recommendation_accepted', key: rec.key, source: rec.source });
      const habits = useHabitStore.getState();
      switch (action.kind) {
        case 'complete-habit': {
          const habit = habits.habits.find((h) => h.id === action.habitId);
          if (habit && !isCompletedOn(habit, todayKey())) habits.toggleCompletion(habit.id);
          break;
        }
        case 'reduce-habit-goal':
          habits.setTarget(action.habitId, action.newTarget);
          break;
        case 'open-news':
          navigate(`/news?category=${action.category}`);
          break;
        case 'open-calendar':
          navigate(`/calendar?date=${action.date}`);
          break;
        case 'acknowledge':
          break;
      }
    },
    [navigate, track],
  );

  const dismiss = useCallback(
    (rec: Recommendation) => track({ type: 'recommendation_dismissed', key: rec.key, source: rec.source }),
    [track],
  );

  return { accept, dismiss };
}
