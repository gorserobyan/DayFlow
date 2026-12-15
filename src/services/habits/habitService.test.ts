import { describe, expect, it } from 'vitest';
import { makeHabit, TODAY } from '@/test/factories';
import { shiftDateKey } from '@/utils/date';
import {
  getCurrentStreak,
  getDayProgress,
  getLongestStreak,
  getRollingRate,
  getWeeklyProgress,
  isCompletedOn,
  toggleCompletion,
  validateHabitInput,
} from './habitService';

describe('habit completion', () => {
  it('marks a habit as completed for a day and keeps completions sorted & unique', () => {
    const habit = makeHabit({ daysAgo: [1, 3] });
    const done = toggleCompletion(habit, TODAY);
    expect(isCompletedOn(done, TODAY)).toBe(true);
    expect(done.completions).toEqual([shiftDateKey(TODAY, -3), shiftDateKey(TODAY, -1), TODAY]);
    expect(habit.completions).toHaveLength(2); // original is not mutated
  });

  it('toggles a completion back off', () => {
    const habit = toggleCompletion(makeHabit({ daysAgo: [0] }), TODAY);
    expect(isCompletedOn(habit, TODAY)).toBe(false);
  });

  it('computes daily progress across habits', () => {
    const habits = [makeHabit({ daysAgo: [0] }), makeHabit({ daysAgo: [1] }), makeHabit({ daysAgo: [0, 1] })];
    expect(getDayProgress(habits, TODAY)).toMatchObject({ completed: 2, total: 3, percent: 67 });
  });

  it('does not count habits that did not exist yet', () => {
    const habits = [makeHabit({ daysAgo: [5] }), makeHabit({ createdAt: new Date(2026, 2, 12).toISOString() })];
    expect(getDayProgress(habits, shiftDateKey(TODAY, -5))).toMatchObject({ completed: 1, total: 1 });
  });

  it('returns 7 days of weekly progress ending today', () => {
    const week = getWeeklyProgress([makeHabit({ daysAgo: [0, 2] })], TODAY);
    expect(week).toHaveLength(7);
    expect(week[6]).toMatchObject({ date: TODAY, percent: 100, label: 'Thu' });
    expect(week[5].percent).toBe(0);
  });

  it('measures the rolling rate against the weekly target', () => {
    expect(getRollingRate(makeHabit({ targetDaysPerWeek: 3, daysAgo: [0, 2] }), TODAY)).toBeCloseTo(2 / 3);
    expect(getRollingRate(makeHabit({ targetDaysPerWeek: 3, daysAgo: [0, 1, 2, 3] }), TODAY)).toBe(1);
  });

  it('validates habit input', () => {
    const base = { name: '', description: '', icon: 'book' as const, color: 'indigo' as const, targetDaysPerWeek: 7 };
    expect(validateHabitInput(base).name).toBeDefined();
    expect(validateHabitInput({ ...base, name: 'Walk' })).toEqual({});
  });
});

describe('streak calculation', () => {
  it('counts consecutive days including today', () => {
    expect(getCurrentStreak(makeHabit({ daysAgo: [0, 1, 2, 3] }).completions, TODAY)).toBe(4);
  });

  it('keeps the streak alive when today is not done yet', () => {
    expect(getCurrentStreak(makeHabit({ daysAgo: [1, 2, 3] }).completions, TODAY)).toBe(3);
  });

  it('resets after a missed day', () => {
    expect(getCurrentStreak(makeHabit({ daysAgo: [2, 3, 4] }).completions, TODAY)).toBe(0);
    expect(getCurrentStreak(makeHabit({ daysAgo: [0, 2, 3] }).completions, TODAY)).toBe(1);
  });

  it('handles month boundaries', () => {
    expect(getCurrentStreak(['2026-02-27', '2026-02-28', '2026-03-01'], '2026-03-01')).toBe(3);
  });

  it('finds the longest streak in history', () => {
    expect(getLongestStreak(makeHabit({ daysAgo: [0, 1, 5, 6, 7, 8, 12] }).completions)).toBe(4);
    expect(getLongestStreak([])).toBe(0);
  });
});
