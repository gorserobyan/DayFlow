import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDefaultAdaptiveState } from '@/services/adaptive';
import { createAdaptiveParser, parseEvents, parseHabits, parseInteractions } from './parsers';
import { fullKey, loadValue, saveValue, STORAGE_KEYS } from './storage';

describe('storage utilities', () => {
  afterEach(() => vi.restoreAllMocks());

  it('round-trips values through localStorage under a namespaced key', () => {
    saveValue(STORAGE_KEYS.preferences, { name: 'Alex', weekStartsOn: 1 });
    expect(localStorage.getItem('dayflow:v1:preferences')).toBe('{"name":"Alex","weekStartsOn":1}');
    expect(loadValue(STORAGE_KEYS.preferences, (v) => v as { name: string }, () => ({ name: '' }))).toEqual({ name: 'Alex', weekStartsOn: 1 });
  });

  it('uses the fallback when the key is missing', () => {
    expect(loadValue(STORAGE_KEYS.events, parseEvents, () => [])).toEqual([]);
  });

  it('uses the fallback for corrupt JSON or invalid shapes', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem(fullKey(STORAGE_KEYS.events), '{not json');
    expect(loadValue(STORAGE_KEYS.events, parseEvents, () => ['fallback'] as never)).toEqual(['fallback']);
    localStorage.setItem(fullKey(STORAGE_KEYS.events), '{"an":"object"}');
    expect(loadValue(STORAGE_KEYS.events, parseEvents, () => ['fallback'] as never)).toEqual(['fallback']);
  });

  it('does not throw when writing fails (e.g. quota exceeded)', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(() => saveValue(STORAGE_KEYS.events, [])).not.toThrow();
  });
});

describe('parsers', () => {
  it('drops invalid items instead of discarding the whole list', () => {
    const events = parseEvents([
      { id: '1', title: 'Ok', date: '2026-03-12', startTime: '09:00', endTime: '10:00', category: 'work' },
      { id: '2', title: 'Bad time', date: '2026-03-12', startTime: '25:00', endTime: '10:00', category: 'work' },
      'garbage',
    ]);
    expect(events?.map((e) => e.id)).toEqual(['1']);
    expect(events?.[0].description).toBe('');
  });

  it('normalises habits: dedupes/sorts completions and clamps the target', () => {
    const [habit] = parseHabits([{ id: 'h', name: 'Read', completions: ['2026-03-02', '2026-03-01', '2026-03-02', 'nope'], targetDaysPerWeek: 12 }]) ?? [];
    expect(habit.completions).toEqual(['2026-03-01', '2026-03-02']);
    expect(habit.targetDaysPerWeek).toBe(7);
    expect(habit.icon).toBe('book');
  });

  it('merges stored adaptive state over defaults and ignores bad values', () => {
    const parse = createAdaptiveParser(() => createDefaultAdaptiveState('2026-03-11'));
    const state = parse({ weights: { habitCompletionWeight: 1.5, missedHabitWeight: 'x' }, categoryAffinity: { technology: 2 } });
    expect(state?.weights.habitCompletionWeight).toBe(1.5);
    expect(state?.weights.missedHabitWeight).toBe(1);
    expect(state?.weights.productiveDayWeight).toBe(1);
    expect(state?.categoryAffinity.technology).toBe(2);
    expect(state?.categoryAffinity.sports).toBe(1);
    expect(parse('nope')).toBeNull();
  });

  it('validates each interaction variant', () => {
    const list = parseInteractions([
      { id: '1', timestamp: 't', type: 'news_read', articleId: 'a', category: 'science' },
      { id: '2', timestamp: 't', type: 'news_read', articleId: 'a', category: 'astrology' },
      { id: '3', timestamp: 't', type: 'unknown' },
    ]);
    expect(list?.map((i) => i.id)).toEqual(['1']);
  });
});
