import { NEWS_CATEGORIES, type AdaptiveState, type AdaptiveWeights, type NewsCategory, type SignalSource, type WeightKey } from '@/types';

export const DEFAULT_WEIGHTS: Readonly<AdaptiveWeights> = Object.freeze({
  habitCompletionWeight: 1,
  missedHabitWeight: 1,
  preferredCategoryWeight: 1,
  recommendationInteractionWeight: 1,
  productiveDayWeight: 1,
});

/**
 * All tunable constants of the adaptive engine live here, so behaviour can be
 * adjusted without touching the algorithm.
 */
export const ADAPTIVE_CONFIG = {
  weightBounds: { min: 0.2, max: 3 },
  priorityBounds: { min: 0.2, max: 3 },
  affinityBounds: { min: 0.2, max: 5 },
  defaultPriority: 1,
  defaultAffinity: 1,

  habitCompleted: { weightDelta: 0.03, priorityDelta: 0.12 },
  habitMissed: { weightDelta: 0.05, priorityDelta: -0.1 },
  newsRead: { weightDelta: 0.03, affinityDelta: 0.25 },
  newsBookmarked: { weightDelta: 0.02, affinityDelta: 0.35 },
  recommendationAccepted: { sourceDelta: 0.12, interactionDelta: 0.05 },
  recommendationDismissed: { sourceDelta: -0.15, interactionDelta: 0.05 },
  recommendationIgnored: { sourceDelta: -0.06, interactionDelta: 0.02 },

  /** A recommendation shown on this many distinct days without any action counts as ignored. */
  ignoreAfterImpressions: 3,
  /** How many past days the missed-habit evaluator will back-fill at most. */
  maxMissedBackfillDays: 14,
  /** Per-unit effect of feedback on a recommendation's score (scaled by recommendationInteractionWeight). */
  feedbackEffect: { accepted: 0.15, dismissed: 0.3, ignored: 0.15 },
  feedbackMultiplierBounds: { min: 0.1, max: 2 },
  minScore: 0.35,
  maxRecommendations: 4,
  historyLimit: 500,
} as const;

export const SOURCE_WEIGHT: Record<SignalSource, WeightKey> = {
  habitCompletion: 'habitCompletionWeight',
  missedHabit: 'missedHabitWeight',
  preferredCategory: 'preferredCategoryWeight',
  productiveDay: 'productiveDayWeight',
};

export const WEIGHT_LABELS: Record<WeightKey, { label: string; description: string }> = {
  habitCompletionWeight: {
    label: 'Habit completion',
    description: 'How strongly the engine reinforces habits you complete consistently.',
  },
  missedHabitWeight: {
    label: 'Missed habits',
    description: 'How strongly the engine reacts to missed habits with smaller, easier goals.',
  },
  preferredCategoryWeight: {
    label: 'Preferred news categories',
    description: 'How much your reading history shapes news ranking and suggestions.',
  },
  recommendationInteractionWeight: {
    label: 'Recommendation feedback',
    description: 'How much your accepts, dismissals and ignored suggestions change future scores.',
  },
  productiveDayWeight: {
    label: 'Productive days',
    description: 'How much your most productive weekday drives planning suggestions.',
  },
};

export function createDefaultAffinity(): Record<NewsCategory, number> {
  return Object.fromEntries(NEWS_CATEGORIES.map((c) => [c, ADAPTIVE_CONFIG.defaultAffinity])) as Record<
    NewsCategory,
    number
  >;
}

export function createDefaultAdaptiveState(lastEvaluatedDate: string | null = null, now: Date = new Date()): AdaptiveState {
  return {
    weights: { ...DEFAULT_WEIGHTS },
    categoryAffinity: createDefaultAffinity(),
    habitPriority: {},
    feedback: {},
    lastEvaluatedDate,
    updatedAt: now.toISOString(),
  };
}
