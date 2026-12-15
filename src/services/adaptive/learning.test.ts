import { describe, expect, it } from 'vitest';
import type { AdaptiveState, InteractionEvent } from '@/types';
import { defaultState, TODAY } from '@/test/factories';
import { ADAPTIVE_CONFIG, DEFAULT_WEIGHTS } from './config';
import { applyInteraction, recordImpressions, resetAdaptation } from './learning';

const NOW = new Date(2026, 2, 12, 10);
const apply = (state: AdaptiveState, ...events: InteractionEvent[]) =>
  events.reduce((s, e) => applyInteraction(s, e, NOW, TODAY), state);

describe('adaptive weight updates', () => {
  it('raises habitCompletionWeight and the habit’s priority on completion', () => {
    const next = apply(defaultState(), { type: 'habit_completed', habitId: 'h1', date: TODAY });
    expect(next.weights.habitCompletionWeight).toBeCloseTo(1 + ADAPTIVE_CONFIG.habitCompleted.weightDelta);
    expect(next.habitPriority.h1).toBeCloseTo(1 + ADAPTIVE_CONFIG.habitCompleted.priorityDelta);
  });

  it('un-completing reverses a completion so toggling cannot inflate weights', () => {
    const next = apply(
      defaultState(),
      { type: 'habit_completed', habitId: 'h1', date: TODAY },
      { type: 'habit_uncompleted', habitId: 'h1', date: TODAY },
    );
    expect(next.weights.habitCompletionWeight).toBeCloseTo(1);
    expect(next.habitPriority.h1).toBeCloseTo(1);
  });

  it('raises missedHabitWeight and lowers priority when a habit is missed', () => {
    const next = apply(defaultState(), { type: 'habit_missed', habitId: 'h1', date: TODAY });
    expect(next.weights.missedHabitWeight).toBeGreaterThan(DEFAULT_WEIGHTS.missedHabitWeight);
    expect(next.habitPriority.h1).toBeLessThan(1);
  });

  it('learns news category affinity from reads and bookmarks', () => {
    const next = apply(
      defaultState(),
      { type: 'news_read', articleId: 'a', category: 'technology' },
      { type: 'news_read', articleId: 'b', category: 'technology' },
      { type: 'news_bookmarked', articleId: 'b', category: 'technology' },
    );
    expect(next.categoryAffinity.technology).toBeGreaterThan(next.categoryAffinity.sports);
    expect(next.weights.preferredCategoryWeight).toBeGreaterThan(1);
  });

  it('accepting a recommendation strengthens its source; dismissing weakens it', () => {
    const accepted = apply(defaultState(), { type: 'recommendation_accepted', key: 'k', source: 'productiveDay' });
    expect(accepted.weights.productiveDayWeight).toBeGreaterThan(1);
    expect(accepted.weights.recommendationInteractionWeight).toBeGreaterThan(1);
    expect(accepted.feedback.k).toMatchObject({ accepted: 1, lastActionDate: TODAY });

    const dismissed = apply(defaultState(), { type: 'recommendation_dismissed', key: 'k', source: 'productiveDay' });
    expect(dismissed.weights.productiveDayWeight).toBeLessThan(1);
    expect(dismissed.feedback.k).toMatchObject({ dismissed: 1, lastActionDate: TODAY });
  });

  it('keeps weights within configured bounds', () => {
    const events = Array.from({ length: 100 }, (): InteractionEvent => ({ type: 'recommendation_dismissed', key: 'k', source: 'missedHabit' }));
    const next = apply(defaultState(), ...events);
    expect(next.weights.missedHabitWeight).toBe(ADAPTIVE_CONFIG.weightBounds.min);
    expect(next.weights.recommendationInteractionWeight).toBe(ADAPTIVE_CONFIG.weightBounds.max);
  });

  it('does not mutate the previous state', () => {
    const state = defaultState();
    apply(state, { type: 'habit_completed', habitId: 'h1', date: TODAY });
    expect(state.weights.habitCompletionWeight).toBe(1);
    expect(state.habitPriority).toEqual({});
  });
});

describe('ignored recommendations', () => {
  const shown = [{ key: 'k', source: 'productiveDay' as const }];

  it('counts one impression per day', () => {
    let { state } = recordImpressions(defaultState(), shown, TODAY);
    ({ state } = recordImpressions(state, shown, TODAY));
    expect(state.feedback.k.impressions).toBe(1);
  });

  it('emits an "ignored" event after being shown on 3 days without action', () => {
    let state = defaultState();
    let ignored: InteractionEvent[] = [];
    for (const day of ['2026-03-10', '2026-03-11', '2026-03-12']) ({ state, ignored } = recordImpressions(state, shown, day));
    expect(ignored).toEqual([{ type: 'recommendation_ignored', key: 'k', source: 'productiveDay' }]);

    const after = apply(state, ...ignored);
    expect(after.weights.productiveDayWeight).toBeLessThan(1);
    expect(after.feedback.k).toMatchObject({ ignored: 1, impressions: 0 });
  });
});

describe('adaptation reset', () => {
  it('restores default weights, affinities, priorities and feedback', () => {
    const trained = apply(
      defaultState(),
      { type: 'habit_completed', habitId: 'h1', date: TODAY },
      { type: 'news_read', articleId: 'a', category: 'science' },
      { type: 'recommendation_dismissed', key: 'k', source: 'missedHabit' },
    );
    const reset = resetAdaptation(trained, NOW);
    expect(reset.weights).toEqual(DEFAULT_WEIGHTS);
    expect(reset.habitPriority).toEqual({});
    expect(reset.feedback).toEqual({});
    expect(new Set(Object.values(reset.categoryAffinity))).toEqual(new Set([1]));
  });

  it('keeps the missed-habit cursor so old misses are not re-applied', () => {
    const state = { ...defaultState(), lastEvaluatedDate: '2026-03-11' };
    expect(resetAdaptation(state).lastEvaluatedDate).toBe('2026-03-11');
    expect(apply(state, { type: 'adaptation_reset' }).weights).toEqual(DEFAULT_WEIGHTS);
  });
});
