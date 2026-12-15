import { describe, expect, it } from 'vitest';
import type { AdaptiveState, Habit, InteractionEvent, NewsArticle, NewsCategory } from '@/types';
import { defaultState, makeHabit, TODAY } from '@/test/factories';
import { applyInteraction } from './learning';
import { feedbackMultiplier, generateRecommendations, type RecommendationContext } from './engine';

const article = (id: string, category: NewsCategory): NewsArticle => ({
  id,
  title: id,
  summary: '',
  body: [],
  source: 'Test',
  author: 'Test',
  category,
  publishedAt: new Date(2026, 2, 12, 8).toISOString(),
  readMinutes: 3,
});

const ctx = (overrides: Partial<RecommendationContext> = {}): RecommendationContext => ({
  habits: [],
  articles: [],
  readIds: new Set(),
  state: defaultState(),
  today: TODAY,
  limit: 10,
  ...overrides,
});

const apply = (state: AdaptiveState, ...events: InteractionEvent[]) =>
  events.reduce((s, e) => applyInteraction(s, e, new Date(2026, 2, 12, 10), TODAY), state);

const reader: Habit = makeHabit({ id: 'read', name: 'Read', daysAgo: [1, 2, 3, 4, 5, 6, 7] });
const exercise: Habit = makeHabit({ id: 'gym', name: 'Exercise', targetDaysPerWeek: 5, daysAgo: [3] });

describe('recommendation generation', () => {
  it('returns nothing without data', () => {
    expect(generateRecommendations(ctx())).toEqual([]);
  });

  it('suggests keeping a streak for a frequently completed habit, with an explanation', () => {
    const [rec] = generateRecommendations(ctx({ habits: [reader] }));
    expect(rec).toMatchObject({ type: 'habit-focus', key: 'habit-focus:read', source: 'habitCompletion' });
    expect(rec.title).toContain('7-day streak');
    expect(rec.explanation).toMatch(/completed “Read” 7 times/);
    expect(rec.factors.map((f) => f.label)).toContain('Completion weight');
    expect(rec.action).toEqual({ kind: 'complete-habit', habitId: 'read', label: 'Mark done' });
  });

  it('suggests a smaller goal for a repeatedly missed habit', () => {
    const rec = generateRecommendations(ctx({ habits: [exercise] })).find((r) => r.type === 'habit-smaller-goal');
    expect(rec).toBeDefined();
    expect(rec?.action).toMatchObject({ kind: 'reduce-habit-goal', habitId: 'gym', newTarget: 3 });
    expect(rec?.explanation).toMatch(/1 of 5 targeted days/);
  });

  it('prioritises a preferred news category once the user reads it', () => {
    const articles = [article('t1', 'technology'), article('t2', 'technology'), article('s1', 'sports')];
    expect(generateRecommendations(ctx({ articles })).some((r) => r.type === 'news-category')).toBe(false);

    const state = apply(defaultState(), ...['a', 'b', 'c'].map((id): InteractionEvent => ({ type: 'news_read', articleId: id, category: 'technology' })));
    const rec = generateRecommendations(ctx({ articles, state })).find((r) => r.type === 'news-category');
    expect(rec).toMatchObject({ key: 'news-category:technology', title: '2 unread Technology stories' });
  });

  it('gives positive feedback when several habits are consistent', () => {
    const habits = ['a', 'b', 'c'].map((id) => makeHabit({ id, daysAgo: [0, 1, 2, 3, 4, 5, 6] }));
    expect(generateRecommendations(ctx({ habits })).some((r) => r.type === 'positive-feedback')).toBe(true);
  });

  it('sorts by score and respects the limit', () => {
    const recs = generateRecommendations(ctx({ habits: [reader, exercise], limit: 1 }));
    expect(recs).toHaveLength(1);
    const all = generateRecommendations(ctx({ habits: [reader, exercise] }));
    expect(all.map((r) => r.score)).toEqual([...all.map((r) => r.score)].sort((a, b) => b - a));
  });
});

describe('diversity', () => {
  it('shows different recommendation types before repeating one', () => {
    const habits = [reader, makeHabit({ id: 'r2', name: 'Write', daysAgo: [1, 2, 3, 4, 5, 6, 7] }), exercise];
    const recs = generateRecommendations(ctx({ habits, limit: 2 }));
    expect(new Set(recs.map((r) => r.type))).toEqual(new Set(['habit-focus', 'habit-smaller-goal']));
  });
});

describe('recommendations use the updated adaptive parameters', () => {
  it('a higher habitCompletionWeight raises the score of habit-focus recommendations', () => {
    const base = generateRecommendations(ctx({ habits: [reader] }))[0].score;
    const state = apply(defaultState(), ...Array.from({ length: 5 }, (): InteractionEvent => ({ type: 'habit_completed', habitId: 'read', date: TODAY })));
    const boosted = generateRecommendations(ctx({ habits: [reader], state }))[0].score;
    expect(boosted).toBeGreaterThan(base);
  });

  it('dismissing a recommendation hides it today and lowers it afterwards', () => {
    const dismissed = apply(defaultState(), { type: 'recommendation_dismissed', key: 'habit-focus:read', source: 'habitCompletion' });
    expect(generateRecommendations(ctx({ habits: [reader], state: dismissed }))).toEqual([]);

    const tomorrow = '2026-03-13';
    const base = generateRecommendations(ctx({ habits: [reader], today: tomorrow }))[0].score;
    const later = generateRecommendations(ctx({ habits: [reader], state: dismissed, today: tomorrow }))[0].score;
    expect(later).toBeLessThan(base);
  });

  it('ignored recommendations lose priority through the feedback multiplier', () => {
    const ignored = apply(
      defaultState(),
      ...Array.from({ length: 3 }, (): InteractionEvent => ({ type: 'recommendation_ignored', key: 'k', source: 'productiveDay' })),
    );
    expect(feedbackMultiplier(ignored, 'k')).toBeLessThan(1);
    expect(feedbackMultiplier(defaultState(), 'k')).toBe(1);
  });

  it('repeated misses make the smaller-goal recommendation more prominent', () => {
    const base = generateRecommendations(ctx({ habits: [exercise] })).find((r) => r.type === 'habit-smaller-goal')!.score;
    const missed = apply(defaultState(), ...Array.from({ length: 4 }, (): InteractionEvent => ({ type: 'habit_missed', habitId: 'gym', date: TODAY })));
    const after = generateRecommendations(ctx({ habits: [exercise], state: missed })).find((r) => r.type === 'habit-smaller-goal')!.score;
    expect(after).toBeGreaterThan(base);
  });
});
