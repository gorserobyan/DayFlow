import type { CalendarEventInput, Habit } from '@/types';
import { createDefaultAdaptiveState } from '@/services/adaptive';
import { shiftDateKey } from '@/utils/date';

export const TODAY = '2026-03-12'; // a Thursday

export function makeHabit(overrides: Partial<Habit> & { daysAgo?: number[] } = {}): Habit {
  const { daysAgo = [], ...rest } = overrides;
  return {
    id: rest.id ?? `h-${Math.random().toString(36).slice(2, 8)}`,
    name: 'Read',
    description: '',
    icon: 'book',
    color: 'indigo',
    targetDaysPerWeek: 7,
    createdAt: new Date(2026, 0, 1).toISOString(),
    completions: [...new Set(daysAgo.map((d) => shiftDateKey(TODAY, -d)))].sort(),
    ...rest,
  };
}

export function makeEventInput(overrides: Partial<CalendarEventInput> = {}): CalendarEventInput {
  return {
    title: 'Planning',
    description: 'Quarterly plan',
    date: TODAY,
    startTime: '10:00',
    endTime: '11:00',
    category: 'work',
    ...overrides,
  };
}

export const defaultState = () => createDefaultAdaptiveState(shiftDateKey(TODAY, -1), new Date(2026, 2, 12));
