import { format } from 'date-fns';
import type { DayProgress, Habit, HabitInput } from '@/types';
import { dateKeyRange, fromDateKey, shiftDateKey, toDateKey } from '@/utils/date';
import { createId } from '@/utils/id';

export function createHabit(input: HabitInput, now: Date = new Date()): Habit {
  return {
    id: createId('habit'),
    ...normalizeHabitInput(input),
    completions: [],
    createdAt: now.toISOString(),
  };
}

export function normalizeHabitInput(input: HabitInput): HabitInput {
  return {
    ...input,
    name: input.name.trim(),
    description: input.description.trim(),
    targetDaysPerWeek: Math.min(7, Math.max(1, Math.round(input.targetDaysPerWeek))),
  };
}

export function validateHabitInput(input: HabitInput): Partial<Record<keyof HabitInput, string>> {
  const errors: Partial<Record<keyof HabitInput, string>> = {};
  if (!input.name.trim()) errors.name = 'Give your habit a name.';
  else if (input.name.trim().length > 60) errors.name = 'Keep the name under 60 characters.';
  if (input.targetDaysPerWeek < 1 || input.targetDaysPerWeek > 7) errors.targetDaysPerWeek = 'Choose 1–7 days.';
  return errors;
}

export function isCompletedOn(habit: Habit, dateKey: string): boolean {
  return habit.completions.includes(dateKey);
}

/** Returns a new habit with the completion for `dateKey` toggled. */
export function toggleCompletion(habit: Habit, dateKey: string): Habit {
  const completions = isCompletedOn(habit, dateKey)
    ? habit.completions.filter((d) => d !== dateKey)
    : [...habit.completions, dateKey].sort();
  return { ...habit, completions };
}

/**
 * Consecutive completed days ending today. If today is not completed yet, the
 * streak is still "alive" and counted from yesterday.
 */
export function getCurrentStreak(completions: string[], today: string): number {
  const set = new Set(completions);
  let cursor = set.has(today) ? today : shiftDateKey(today, -1);
  let streak = 0;
  while (set.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

export function getLongestStreak(completions: string[]): number {
  const sorted = [...new Set(completions)].sort();
  let longest = 0;
  let current = 0;
  let previous: string | null = null;
  for (const day of sorted) {
    current = previous && shiftDateKey(previous, 1) === day ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = day;
  }
  return longest;
}

export function countCompletionsBetween(habit: Habit, start: string, end: string): number {
  return habit.completions.filter((d) => d >= start && d <= end).length;
}

/** Completions in the 7 days ending on `day`, relative to the weekly target (0–1). */
export function getRollingRate(habit: Habit, day: string): number {
  const count = countCompletionsBetween(habit, shiftDateKey(day, -6), day);
  return Math.min(1, count / habit.targetDaysPerWeek);
}

export function habitExistedOn(habit: Habit, dateKey: string): boolean {
  return toDateKey(new Date(habit.createdAt)) <= dateKey;
}

export function getDayProgress(habits: Habit[], dateKey: string): DayProgress {
  const active = habits.filter((h) => habitExistedOn(h, dateKey));
  const completed = active.filter((h) => isCompletedOn(h, dateKey)).length;
  return {
    date: dateKey,
    label: format(fromDateKey(dateKey), 'EEE'),
    completed,
    total: active.length,
    percent: active.length ? Math.round((completed / active.length) * 100) : 0,
  };
}

/** Per-day completion for the 7 days ending on `today`. */
export function getWeeklyProgress(habits: Habit[], today: string): DayProgress[] {
  return dateKeyRange(shiftDateKey(today, -6), today).map((d) => getDayProgress(habits, d));
}

/** Share of weekly targets met over the last 7 days, across all habits (0–100). */
export function getWeeklyCompletionRate(habits: Habit[], today: string): number {
  if (!habits.length) return 0;
  const total = habits.reduce((sum, h) => sum + getRollingRate(h, today), 0);
  return Math.round((total / habits.length) * 100);
}
