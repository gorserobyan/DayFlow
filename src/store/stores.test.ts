import { beforeEach, describe, expect, it } from 'vitest';
import { makeEventInput, makeHabit } from '@/test/factories';
import { DEFAULT_WEIGHTS } from '@/services/adaptive';
import { fullKey, STORAGE_KEYS } from '@/services/storage';
import { todayKey } from '@/utils/date';
import { useAdaptiveStore, useEventStore, useHabitStore, useNewsStore, usePreferencesStore } from './index';

const stored = (key: (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]) => JSON.parse(localStorage.getItem(fullKey(key)) ?? 'null');

const hydrateAll = () =>
  [useEventStore, useHabitStore, useNewsStore, usePreferencesStore, useAdaptiveStore].forEach((s) => s.getState().hydrate());

describe('LocalStorage persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    hydrateAll();
  });

  it('seeds demo data on first launch', () => {
    expect(useEventStore.getState().events.length).toBeGreaterThan(0);
    expect(useHabitStore.getState().habits.map((h) => h.name)).toContain('Read 20 minutes');
  });

  it('persists created and edited calendar events across a reload', () => {
    useEventStore.setState({ events: [] });
    const created = useEventStore.getState().addEvent(makeEventInput({ title: 'Launch' }));
    useEventStore.getState().updateEvent(created.id, makeEventInput({ title: 'Launch v2', category: 'learning' }));
    expect(stored(STORAGE_KEYS.events)).toMatchObject([{ id: created.id, title: 'Launch v2' }]);

    useEventStore.getState().hydrate(); // re-read from localStorage, as on page load
    expect(useEventStore.getState().events).toMatchObject([{ id: created.id, title: 'Launch v2', category: 'learning' }]);
  });

  it('persists event deletion', () => {
    const [first] = useEventStore.getState().events;
    useEventStore.getState().deleteEvent(first.id);
    useEventStore.getState().hydrate();
    expect(useEventStore.getState().events.find((e) => e.id === first.id)).toBeUndefined();
  });

  it('persists habit completion and feeds the adaptive engine', () => {
    const habit = makeHabit({ id: 'h1' });
    useHabitStore.setState({ habits: [habit] });
    useHabitStore.getState().toggleCompletion('h1');

    useHabitStore.getState().hydrate();
    useAdaptiveStore.getState().hydrate();
    expect(useHabitStore.getState().habits[0].completions).toContain(todayKey());
    expect(useAdaptiveStore.getState().adaptive.weights.habitCompletionWeight).toBeGreaterThan(1);
    expect(useAdaptiveStore.getState().adaptive.habitPriority.h1).toBeGreaterThan(1);
    expect(useAdaptiveStore.getState().history.at(-1)).toMatchObject({ type: 'habit_completed', habitId: 'h1' });
  });

  it('persists news bookmarks and read status', () => {
    const article = { id: 'a1', category: 'technology' } as Parameters<ReturnType<typeof useNewsStore.getState>['markRead']>[0];
    useNewsStore.getState().toggleBookmark(article);
    useNewsStore.getState().markRead(article);
    useNewsStore.getState().hydrate();
    expect(useNewsStore.getState()).toMatchObject({ bookmarks: ['a1'], readIds: ['a1'] });
    expect(useAdaptiveStore.getState().adaptive.categoryAffinity.technology).toBeGreaterThan(1);
  });

  it('persists preferences', () => {
    usePreferencesStore.getState().updatePreferences({ name: 'Sam', weekStartsOn: 0 });
    usePreferencesStore.getState().hydrate();
    expect(usePreferencesStore.getState().preferences).toEqual({ name: 'Sam', weekStartsOn: 0 });
  });

  it('falls back to defaults when stored adaptive data is corrupt', () => {
    localStorage.setItem(fullKey(STORAGE_KEYS.adaptive), '"broken"');
    useAdaptiveStore.getState().hydrate();
    expect(useAdaptiveStore.getState().adaptive.weights).toEqual(DEFAULT_WEIGHTS);
  });
});

describe('adaptation reset', () => {
  beforeEach(() => {
    localStorage.clear();
    hydrateAll();
  });

  it('restores default parameters without deleting events, habits or bookmarks', () => {
    const events = useEventStore.getState().events;
    const habits = useHabitStore.getState().habits;
    useHabitStore.getState().toggleCompletion(habits[0].id);
    useNewsStore.getState().toggleBookmark({ id: 'a1', category: 'science' } as never);
    useAdaptiveStore.getState().track({ type: 'recommendation_dismissed', key: 'k', source: 'missedHabit' });
    expect(useAdaptiveStore.getState().adaptive.weights).not.toEqual(DEFAULT_WEIGHTS);

    useAdaptiveStore.getState().resetAdaptation();
    hydrateAll(); // as after a page refresh

    const { adaptive, history } = useAdaptiveStore.getState();
    expect(adaptive.weights).toEqual(DEFAULT_WEIGHTS);
    expect(adaptive.habitPriority).toEqual({});
    expect(adaptive.feedback).toEqual({});
    expect(history.at(-1)?.type).toBe('adaptation_reset');
    expect(useEventStore.getState().events).toEqual(events);
    expect(useHabitStore.getState().habits.map((h) => h.id)).toEqual(habits.map((h) => h.id));
    expect(useHabitStore.getState().habits[0].completions).toContain(todayKey());
    expect(useNewsStore.getState().bookmarks).toEqual(['a1']);
  });
});

describe('missed habit evaluation', () => {
  it('applies misses once per day', () => {
    localStorage.clear();
    hydrateAll();
    const habit = makeHabit({ id: 'never-done', createdAt: new Date(Date.now() - 30 * 86_400_000).toISOString() });
    const yesterdayMinus3 = new Date(Date.now() - 4 * 86_400_000);
    useAdaptiveStore.setState((s) => ({ adaptive: { ...s.adaptive, lastEvaluatedDate: todayKey(yesterdayMinus3) } }));

    useAdaptiveStore.getState().evaluateMissedHabits([habit]);
    const misses = useAdaptiveStore.getState().history.filter((h) => h.type === 'habit_missed');
    expect(misses).toHaveLength(3);
    expect(useAdaptiveStore.getState().adaptive.habitPriority['never-done']).toBeLessThan(1);

    useAdaptiveStore.getState().evaluateMissedHabits([habit]);
    expect(useAdaptiveStore.getState().history.filter((h) => h.type === 'habit_missed')).toHaveLength(3);
  });
});
