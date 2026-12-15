import { describe, expect, it } from 'vitest';
import { makeHabit, TODAY } from '@/test/factories';
import { detectMissedHabits, isMissedOn } from './missedHabits';

describe('missed habit detection', () => {
  it('flags a daily habit that was skipped', () => {
    expect(isMissedOn(makeHabit({ daysAgo: [2] }), '2026-03-11')).toBe(true);
    expect(isMissedOn(makeHabit({ daysAgo: [1] }), '2026-03-11')).toBe(false);
  });

  it('does not penalise rest days when the weekly target is still met', () => {
    const habit = makeHabit({ targetDaysPerWeek: 3, daysAgo: [2, 3, 4] });
    expect(isMissedOn(habit, '2026-03-11')).toBe(false);
  });

  it('evaluates only elapsed days after the last evaluation', () => {
    const habit = makeHabit({ id: 'h', daysAgo: [] });
    expect(detectMissedHabits([habit], '2026-03-09', TODAY).map((e) => 'date' in e && e.date)).toEqual(['2026-03-10', '2026-03-11']);
    expect(detectMissedHabits([habit], '2026-03-11', TODAY)).toEqual([]);
  });

  it('caps back-fill to the configured number of days', () => {
    expect(detectMissedHabits([makeHabit()], '2025-01-01', TODAY)).toHaveLength(14);
  });
});
