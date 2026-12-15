import type { NewsCategory } from './news';

/** The behavioural signal a recommendation is derived from. Each maps to one weight. */
export type SignalSource = 'habitCompletion' | 'missedHabit' | 'preferredCategory' | 'productiveDay';

export interface AdaptiveWeights {
  habitCompletionWeight: number;
  missedHabitWeight: number;
  preferredCategoryWeight: number;
  recommendationInteractionWeight: number;
  productiveDayWeight: number;
}

export type WeightKey = keyof AdaptiveWeights;

export interface RecommendationFeedback {
  accepted: number;
  dismissed: number;
  ignored: number;
  /** Distinct days shown since the last explicit interaction. */
  impressions: number;
  lastShown: string | null;
  /** Day of the last accept/dismiss — such recommendations are hidden for the rest of that day. */
  lastActionDate: string | null;
}

export interface AdaptiveState {
  weights: AdaptiveWeights;
  categoryAffinity: Record<NewsCategory, number>;
  habitPriority: Record<string, number>;
  feedback: Record<string, RecommendationFeedback>;
  /** Last day evaluated for missed habits (`yyyy-MM-dd`). */
  lastEvaluatedDate: string | null;
  updatedAt: string;
}

export type InteractionEvent =
  | { type: 'habit_completed'; habitId: string; date: string }
  | { type: 'habit_uncompleted'; habitId: string; date: string }
  | { type: 'habit_missed'; habitId: string; date: string }
  | { type: 'news_read'; articleId: string; category: NewsCategory }
  | { type: 'news_bookmarked'; articleId: string; category: NewsCategory }
  | { type: 'recommendation_accepted'; key: string; source: SignalSource }
  | { type: 'recommendation_dismissed'; key: string; source: SignalSource }
  | { type: 'recommendation_ignored'; key: string; source: SignalSource }
  | { type: 'adaptation_reset' };

export type InteractionType = InteractionEvent['type'];

export type InteractionRecord = InteractionEvent & { id: string; timestamp: string };

export type RecommendationType =
  | 'habit-focus'
  | 'habit-smaller-goal'
  | 'news-category'
  | 'productive-day'
  | 'positive-feedback';

export type RecommendationAction =
  | { kind: 'complete-habit'; habitId: string; label: string }
  | { kind: 'reduce-habit-goal'; habitId: string; newTarget: number; label: string }
  | { kind: 'open-news'; category: NewsCategory; label: string }
  | { kind: 'open-calendar'; date: string; label: string }
  | { kind: 'acknowledge'; label: string };

export interface RecommendationFactor {
  label: string;
  value: string;
}

export interface Recommendation {
  /** Stable key used to track feedback, e.g. `habit-focus:<habitId>`. */
  key: string;
  type: RecommendationType;
  source: SignalSource;
  title: string;
  message: string;
  explanation: string;
  factors: RecommendationFactor[];
  score: number;
  action: RecommendationAction;
}

export interface BehaviorStats {
  totalCompletions: number;
  completionsLast7: number;
  completionRateLast7: number;
  missesRecorded: number;
  mostProductiveDay: string | null;
  completionsByWeekday: { day: string; completions: number }[];
  readsByCategory: Partial<Record<NewsCategory, number>>;
  topCategory: NewsCategory | null;
  recommendationsAccepted: number;
  recommendationsDismissed: number;
  recommendationsIgnored: number;
  acceptanceRate: number | null;
}
