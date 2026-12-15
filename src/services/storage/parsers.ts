import {
  EVENT_CATEGORIES,
  HABIT_COLORS,
  HABIT_ICONS,
  NEWS_CATEGORIES,
  type AdaptiveState,
  type CalendarEvent,
  type Habit,
  type InteractionEvent,
  type InteractionRecord,
  type NewsCategory,
  type RecommendationFeedback,
  type UserPreferences,
} from '@/types';
import { isDateKey, isTimeString } from '@/utils/date';
import type { Parser } from './storage';

type UnknownRecord = Record<string, unknown>;

export function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const isString = (v: unknown): v is string => typeof v === 'string';
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isOneOf =
  <T extends string>(values: readonly T[]) =>
  (v: unknown): v is T =>
    typeof v === 'string' && (values as readonly string[]).includes(v);

export const isEventCategory = isOneOf(EVENT_CATEGORIES);
export const isNewsCategory = isOneOf(NEWS_CATEGORIES);

/** Parses an array, silently dropping invalid items instead of discarding everything. */
function arrayOf<T>(parseItem: (v: unknown) => T | null): Parser<T[]> {
  return (raw) => {
    if (!Array.isArray(raw)) return null;
    return raw.map(parseItem).filter((x): x is T => x !== null);
  };
}

export const parseEvent = (v: unknown): CalendarEvent | null => {
  if (!isRecord(v)) return null;
  const { id, title, description, date, startTime, endTime, category, createdAt, updatedAt } = v;
  if (!isString(id) || !isString(title) || !isDateKey(date)) return null;
  if (!isTimeString(startTime) || !isTimeString(endTime) || !isEventCategory(category)) return null;
  return {
    id,
    title,
    description: isString(description) ? description : '',
    date,
    startTime,
    endTime,
    category,
    createdAt: isString(createdAt) ? createdAt : new Date().toISOString(),
    updatedAt: isString(updatedAt) ? updatedAt : new Date().toISOString(),
  };
};

export const parseHabit = (v: unknown): Habit | null => {
  if (!isRecord(v)) return null;
  const { id, name, description, icon, color, targetDaysPerWeek, completions, createdAt } = v;
  if (!isString(id) || !isString(name) || !Array.isArray(completions)) return null;
  return {
    id,
    name,
    description: isString(description) ? description : '',
    icon: isOneOf(HABIT_ICONS)(icon) ? icon : 'book',
    color: isOneOf(HABIT_COLORS)(color) ? color : 'indigo',
    targetDaysPerWeek: isNumber(targetDaysPerWeek) ? Math.min(7, Math.max(1, Math.round(targetDaysPerWeek))) : 7,
    completions: [...new Set(completions.filter(isDateKey))].sort(),
    createdAt: isString(createdAt) ? createdAt : new Date().toISOString(),
  };
};

export const parseEvents = arrayOf(parseEvent);
export const parseHabits = arrayOf(parseHabit);

export interface NewsPersistedState {
  bookmarks: string[];
  readIds: string[];
}

export const parseNewsState: Parser<NewsPersistedState> = (v) => {
  if (!isRecord(v)) return null;
  return {
    bookmarks: Array.isArray(v.bookmarks) ? v.bookmarks.filter(isString) : [],
    readIds: Array.isArray(v.readIds) ? v.readIds.filter(isString) : [],
  };
};

export const parsePreferences: Parser<UserPreferences> = (v) => {
  if (!isRecord(v)) return null;
  return {
    name: isString(v.name) ? v.name.slice(0, 40) : '',
    weekStartsOn: v.weekStartsOn === 0 ? 0 : 1,
  };
};

function numberRecord(v: unknown): Record<string, number> {
  if (!isRecord(v)) return {};
  return Object.fromEntries(Object.entries(v).filter((e): e is [string, number] => isNumber(e[1])));
}

const parseFeedback = (v: unknown): RecommendationFeedback | null => {
  if (!isRecord(v)) return null;
  const n = (x: unknown) => (isNumber(x) ? x : 0);
  return {
    accepted: n(v.accepted),
    dismissed: n(v.dismissed),
    ignored: n(v.ignored),
    impressions: n(v.impressions),
    lastShown: isDateKey(v.lastShown) ? v.lastShown : null,
    lastActionDate: isDateKey(v.lastActionDate) ? v.lastActionDate : null,
  };
};

/** Merges stored adaptive state over defaults so newly added weights get default values. */
export function createAdaptiveParser(defaults: () => AdaptiveState): Parser<AdaptiveState> {
  return (v) => {
    if (!isRecord(v) || !isRecord(v.weights)) return null;
    const base = defaults();
    const weights = { ...base.weights };
    for (const key of Object.keys(weights) as (keyof typeof weights)[]) {
      const value = v.weights[key];
      if (isNumber(value)) weights[key] = value;
    }
    const affinity = numberRecord(v.categoryAffinity);
    const categoryAffinity = { ...base.categoryAffinity };
    for (const c of NEWS_CATEGORIES) if (c in affinity) categoryAffinity[c as NewsCategory] = affinity[c];

    const feedback: Record<string, RecommendationFeedback> = {};
    if (isRecord(v.feedback)) {
      for (const [key, value] of Object.entries(v.feedback)) {
        const parsed = parseFeedback(value);
        if (parsed) feedback[key] = parsed;
      }
    }
    return {
      weights,
      categoryAffinity,
      habitPriority: numberRecord(v.habitPriority),
      feedback,
      lastEvaluatedDate: isDateKey(v.lastEvaluatedDate) ? v.lastEvaluatedDate : base.lastEvaluatedDate,
      updatedAt: isString(v.updatedAt) ? v.updatedAt : base.updatedAt,
    };
  };
}

const SIGNAL_SOURCES = ['habitCompletion', 'missedHabit', 'preferredCategory', 'productiveDay'] as const;
const isSignalSource = isOneOf(SIGNAL_SOURCES);

function parseInteractionEvent(v: UnknownRecord): InteractionEvent | null {
  switch (v.type) {
    case 'habit_completed':
    case 'habit_uncompleted':
    case 'habit_missed':
      return isString(v.habitId) && isDateKey(v.date) ? { type: v.type, habitId: v.habitId, date: v.date } : null;
    case 'news_read':
    case 'news_bookmarked':
      return isString(v.articleId) && isNewsCategory(v.category)
        ? { type: v.type, articleId: v.articleId, category: v.category }
        : null;
    case 'recommendation_accepted':
    case 'recommendation_dismissed':
    case 'recommendation_ignored':
      return isString(v.key) && isSignalSource(v.source) ? { type: v.type, key: v.key, source: v.source } : null;
    case 'adaptation_reset':
      return { type: 'adaptation_reset' };
    default:
      return null;
  }
}

export const parseInteractions = arrayOf<InteractionRecord>((v) => {
  if (!isRecord(v) || !isString(v.id) || !isString(v.timestamp)) return null;
  const event = parseInteractionEvent(v);
  return event ? { ...event, id: v.id, timestamp: v.timestamp } : null;
});
