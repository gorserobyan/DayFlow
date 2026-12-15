import type { AdaptiveState, InteractionEvent, RecommendationFeedback, SignalSource, WeightKey } from '@/types';
import { toDateKey } from '@/utils/date';
import { clamp, round } from '@/utils/math';
import { ADAPTIVE_CONFIG as C, SOURCE_WEIGHT, createDefaultAdaptiveState } from './config';

const { weightBounds: WB, priorityBounds: PB, affinityBounds: AB } = C;

function bump(value: number, delta: number, bounds: { min: number; max: number }): number {
  return round(clamp(value + delta, bounds.min, bounds.max), 3);
}

function bumpWeight(state: AdaptiveState, key: WeightKey, delta: number): AdaptiveState['weights'] {
  return { ...state.weights, [key]: bump(state.weights[key], delta, WB) };
}

function bumpPriority(state: AdaptiveState, habitId: string, delta: number): AdaptiveState['habitPriority'] {
  const current = state.habitPriority[habitId] ?? C.defaultPriority;
  return { ...state.habitPriority, [habitId]: bump(current, delta, PB) };
}

export function getFeedback(state: AdaptiveState, key: string): RecommendationFeedback {
  return (
    state.feedback[key] ?? { accepted: 0, dismissed: 0, ignored: 0, impressions: 0, lastShown: null, lastActionDate: null }
  );
}

function applyRecommendationFeedback(
  state: AdaptiveState,
  key: string,
  source: SignalSource,
  kind: 'accepted' | 'dismissed' | 'ignored',
  today: string,
): AdaptiveState {
  const rule =
    kind === 'accepted' ? C.recommendationAccepted : kind === 'dismissed' ? C.recommendationDismissed : C.recommendationIgnored;
  const weights = bumpWeight(state, SOURCE_WEIGHT[source], rule.sourceDelta);
  weights.recommendationInteractionWeight = bump(weights.recommendationInteractionWeight, rule.interactionDelta, WB);
  const fb = getFeedback(state, key);
  const updated: RecommendationFeedback = {
    ...fb,
    [kind]: fb[kind] + 1,
    impressions: 0,
    lastActionDate: kind === 'ignored' ? fb.lastActionDate : today,
  };
  return { ...state, weights, feedback: { ...state.feedback, [key]: updated } };
}

/**
 * Pure reducer: returns the adaptive state after one user interaction.
 * This is the single place where adaptation rules are defined.
 */
export function applyInteraction(
  state: AdaptiveState,
  event: InteractionEvent,
  now: Date = new Date(),
  today: string = toDateKey(now),
): AdaptiveState {
  let next: AdaptiveState;
  switch (event.type) {
    case 'habit_completed':
      next = {
        ...state,
        weights: bumpWeight(state, 'habitCompletionWeight', C.habitCompleted.weightDelta),
        habitPriority: bumpPriority(state, event.habitId, C.habitCompleted.priorityDelta),
      };
      break;
    case 'habit_uncompleted':
      // Undo a completion so toggling on/off cannot inflate weights.
      next = {
        ...state,
        weights: bumpWeight(state, 'habitCompletionWeight', -C.habitCompleted.weightDelta),
        habitPriority: bumpPriority(state, event.habitId, -C.habitCompleted.priorityDelta),
      };
      break;
    case 'habit_missed':
      next = {
        ...state,
        weights: bumpWeight(state, 'missedHabitWeight', C.habitMissed.weightDelta),
        habitPriority: bumpPriority(state, event.habitId, C.habitMissed.priorityDelta),
      };
      break;
    case 'news_read':
    case 'news_bookmarked': {
      const rule = event.type === 'news_read' ? C.newsRead : C.newsBookmarked;
      next = {
        ...state,
        weights: bumpWeight(state, 'preferredCategoryWeight', rule.weightDelta),
        categoryAffinity: {
          ...state.categoryAffinity,
          [event.category]: bump(state.categoryAffinity[event.category], rule.affinityDelta, AB),
        },
      };
      break;
    }
    case 'recommendation_accepted':
      next = applyRecommendationFeedback(state, event.key, event.source, 'accepted', today);
      break;
    case 'recommendation_dismissed':
      next = applyRecommendationFeedback(state, event.key, event.source, 'dismissed', today);
      break;
    case 'recommendation_ignored':
      next = applyRecommendationFeedback(state, event.key, event.source, 'ignored', today);
      break;
    case 'adaptation_reset':
      return resetAdaptation(state, now);
  }
  return { ...next, updatedAt: now.toISOString() };
}

/**
 * Records that recommendations were displayed today. Returns the new state plus
 * "ignored" events for recommendations shown on too many days without action.
 */
export function recordImpressions(
  state: AdaptiveState,
  shown: { key: string; source: SignalSource }[],
  today: string,
): { state: AdaptiveState; ignored: InteractionEvent[] } {
  const feedback = { ...state.feedback };
  const ignored: InteractionEvent[] = [];
  for (const { key, source } of shown) {
    const fb = getFeedback(state, key);
    if (fb.lastShown === today) continue;
    const impressions = fb.impressions + 1;
    feedback[key] = { ...fb, impressions, lastShown: today };
    if (impressions >= C.ignoreAfterImpressions) ignored.push({ type: 'recommendation_ignored', key, source });
  }
  return { state: { ...state, feedback }, ignored };
}

/** Restores default parameters. Keeps the missed-habit evaluation cursor so past misses are not re-counted. */
export function resetAdaptation(state: AdaptiveState, now: Date = new Date()): AdaptiveState {
  return createDefaultAdaptiveState(state.lastEvaluatedDate, now);
}
