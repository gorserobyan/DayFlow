import type { Habit, InteractionEvent } from '@/types';
import { countCompletionsBetween, habitExistedOn, isCompletedOn } from '@/services/habits';
import { dateKeyRange, shiftDateKey } from '@/utils/date';
import { ADAPTIVE_CONFIG } from './config';

/**
 * A day counts as "missed" for a habit when it was not completed and the
 * rolling 7-day completion count (ending that day) is below the weekly target.
 * This way a 3×/week habit is not penalised for rest days.
 */
export function isMissedOn(habit: Habit, day: string): boolean {
  if (!habitExistedOn(habit, day) || isCompletedOn(habit, day)) return false;
  return countCompletionsBetween(habit, shiftDateKey(day, -6), day) < habit.targetDaysPerWeek;
}

/** Finds misses for every fully elapsed day after `lastEvaluated`, up to yesterday. */
export function detectMissedHabits(habits: Habit[], lastEvaluated: string | null, today: string): InteractionEvent[] {
  const yesterday = shiftDateKey(today, -1);
  const earliest = shiftDateKey(today, -ADAPTIVE_CONFIG.maxMissedBackfillDays);
  const startCandidate = lastEvaluated ? shiftDateKey(lastEvaluated, 1) : yesterday;
  const start = startCandidate < earliest ? earliest : startCandidate;
  if (start > yesterday) return [];

  const events: InteractionEvent[] = [];
  for (const day of dateKeyRange(start, yesterday)) {
    for (const habit of habits) {
      if (isMissedOn(habit, day)) events.push({ type: 'habit_missed', habitId: habit.id, date: day });
    }
  }
  return events;
}
