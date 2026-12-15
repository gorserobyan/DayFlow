import { format, getDay, nextDay, type Day } from 'date-fns';
import type { AdaptiveState, Habit, NewsArticle, NewsCategory, Recommendation, RecommendationFactor } from '@/types';
import { NEWS_CATEGORIES } from '@/types';
import { countCompletionsBetween, getCurrentStreak, getRollingRate, habitExistedOn, isCompletedOn } from '@/services/habits';
import { fromDateKey, shiftDateKey, toDateKey } from '@/utils/date';
import { clamp, round } from '@/utils/math';
import { findMostProductiveDay } from './analytics';
import { ADAPTIVE_CONFIG as C } from './config';
import { getFeedback } from './learning';

export interface RecommendationContext {
  habits: Habit[];
  articles: NewsArticle[];
  readIds: ReadonlySet<string>;
  state: AdaptiveState;
  today: string;
  limit?: number;
}

type Candidate = Omit<Recommendation, 'score' | 'factors'> & { baseScore: number; factors: RecommendationFactor[] };

const fmt = (n: number) => `×${round(n, 2).toFixed(2)}`;
const pct = (n: number) => `${Math.round(n * 100)}%`;

export function categoryLabel(category: NewsCategory): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export function getHabitPriority(state: AdaptiveState, habitId: string): number {
  return state.habitPriority[habitId] ?? C.defaultPriority;
}

/** Affinity of a category relative to the average across all categories (1 = neutral). */
export function relativeAffinity(state: AdaptiveState, category: NewsCategory): number {
  const values = NEWS_CATEGORIES.map((c) => state.categoryAffinity[c]);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return mean > 0 ? state.categoryAffinity[category] / mean : 1;
}

/** Score multiplier derived from past feedback on this exact recommendation. */
export function feedbackMultiplier(state: AdaptiveState, key: string): number {
  const fb = getFeedback(state, key);
  const e = C.feedbackEffect;
  const net = e.accepted * fb.accepted - e.dismissed * fb.dismissed - e.ignored * fb.ignored;
  return clamp(
    1 + state.weights.recommendationInteractionWeight * net,
    C.feedbackMultiplierBounds.min,
    C.feedbackMultiplierBounds.max,
  );
}

function habitFocusCandidates({ habits, state, today }: RecommendationContext): Candidate[] {
  const w = state.weights.habitCompletionWeight;
  return habits
    .filter((h) => !isCompletedOn(h, today) && habitExistedOn(h, today))
    .map((habit): Candidate | null => {
      const rate = getRollingRate(habit, shiftDateKey(today, -1));
      if (rate < 0.4) return null;
      const streak = getCurrentStreak(habit.completions, today);
      const priority = getHabitPriority(state, habit.id);
      const done7 = countCompletionsBetween(habit, shiftDateKey(today, -7), shiftDateKey(today, -1));
      const baseScore = (0.4 + 0.6 * rate + Math.min(streak, 10) * 0.05) * priority * w;
      return {
        key: `habit-focus:${habit.id}`,
        type: 'habit-focus',
        source: 'habitCompletion',
        title: streak > 1 ? `Keep your ${streak}-day streak going` : `Make time for “${habit.name}”`,
        message:
          streak > 1
            ? `You haven't checked off “${habit.name}” yet today. One more day extends your streak.`
            : `You usually keep up with “${habit.name}”. Checking it off today keeps the momentum.`,
        explanation: `You completed “${habit.name}” ${done7} time${done7 === 1 ? '' : 's'} in the last 7 days (target ${habit.targetDaysPerWeek}). Habits you complete often get a higher priority.`,
        factors: [
          { label: 'Weekly rate', value: pct(rate) },
          { label: 'Streak', value: `${streak} d` },
          { label: 'Habit priority', value: fmt(priority) },
          { label: 'Completion weight', value: fmt(w) },
        ],
        baseScore,
        action: { kind: 'complete-habit', habitId: habit.id, label: 'Mark done' },
      };
    })
    .filter((c): c is Candidate => c !== null);
}

function smallerGoalCandidates({ habits, state, today }: RecommendationContext): Candidate[] {
  const w = state.weights.missedHabitWeight;
  const yesterday = shiftDateKey(today, -1);
  return habits
    .map((habit): Candidate | null => {
      // Only judge habits that have existed for a full week.
      if (!habitExistedOn(habit, shiftDateKey(today, -7))) return null;
      const done7 = countCompletionsBetween(habit, shiftDateKey(today, -7), yesterday);
      const missRate = 1 - Math.min(1, done7 / habit.targetDaysPerWeek);
      if (missRate < 0.5) return null;
      const priority = getHabitPriority(state, habit.id);
      // Lower priority (repeated misses) makes a smaller goal more relevant.
      const baseScore = missRate * w * (1 + Math.max(0, C.defaultPriority - priority));
      const canReduce = habit.targetDaysPerWeek > 1;
      // Step down gently: roughly half the target, but never below what was actually achieved + 1.
      const newTarget = clamp(Math.max(done7 + 1, Math.ceil(habit.targetDaysPerWeek / 2)), 1, habit.targetDaysPerWeek - 1);
      return {
        key: `habit-smaller-goal:${habit.id}`,
        type: 'habit-smaller-goal',
        source: 'missedHabit',
        title: canReduce ? `Try a smaller goal for “${habit.name}”` : `Make “${habit.name}” easier`,
        message: canReduce
          ? `Aim for ${newTarget}× per week instead of ${habit.targetDaysPerWeek}×. Small wins build lasting habits.`
          : `Try a 2-minute version of “${habit.name}”. Showing up matters more than intensity.`,
        explanation: `You completed “${habit.name}” ${done7} of ${habit.targetDaysPerWeek} targeted days last week. Repeated misses lower a habit's priority, so DayFlow suggests an easier target instead of pushing harder.`,
        factors: [
          { label: 'Missed share', value: pct(missRate) },
          { label: 'Habit priority', value: fmt(priority) },
          { label: 'Missed-habit weight', value: fmt(w) },
        ],
        baseScore,
        action: canReduce
          ? { kind: 'reduce-habit-goal', habitId: habit.id, newTarget, label: `Set ${newTarget}× / week` }
          : { kind: 'acknowledge', label: 'Got it' },
      };
    })
    .filter((c): c is Candidate => c !== null);
}

function newsCategoryCandidates({ articles, readIds, state }: RecommendationContext): Candidate[] {
  const w = state.weights.preferredCategoryWeight;
  const ranked = [...NEWS_CATEGORIES].sort((a, b) => state.categoryAffinity[b] - state.categoryAffinity[a]);
  const top = ranked[0];
  const rel = relativeAffinity(state, top);
  if (rel < 1.1) return [];
  const unread = articles.filter((a) => a.category === top && !readIds.has(a.id)).length;
  if (unread === 0) return [];
  const label = categoryLabel(top);
  return [
    {
      key: `news-category:${top}`,
      type: 'news-category',
      source: 'preferredCategory',
      title: `${unread} unread ${label} ${unread === 1 ? 'story' : 'stories'}`,
      message: `${label} is your most-read topic. Catch up on the latest stories picked for you.`,
      explanation: `You read and save ${label} articles more than other topics, so its affinity is ${fmt(rel)} the average. ${label} stories are ranked higher in your feed.`,
      factors: [
        { label: `${label} affinity`, value: fmt(rel) },
        { label: 'Unread', value: String(unread) },
        { label: 'Category weight', value: fmt(w) },
      ],
      baseScore: (Math.min(2, rel) * 0.6 + Math.min(unread, 6) * 0.05) * w,
      action: { kind: 'open-news', category: top, label: `Read ${label}` },
    },
  ];
}

function productiveDayCandidates({ habits, state, today }: RecommendationContext): Candidate[] {
  const productive = findMostProductiveDay(habits, today);
  if (!productive) return [];
  const w = state.weights.productiveDayWeight;
  const todayDate = fromDateKey(today);
  const isToday = getDay(todayDate) === productive.weekday;
  const target = isToday ? todayDate : nextDay(todayDate, productive.weekday as Day);
  const daysAway = Math.round((target.getTime() - todayDate.getTime()) / 86_400_000);
  if (!isToday && daysAway > 2) return [];
  return [
    {
      key: `productive-day:${productive.weekday}`,
      type: 'productive-day',
      source: 'productiveDay',
      title: isToday ? `It's ${productive.name}, your most productive day` : `${productive.name} is your power day`,
      message: isToday
        ? 'Schedule your most demanding task today and protect a focus block.'
        : `Plan a focus block for ${format(target, 'EEEE, MMM d')} while it's still open.`,
      explanation: `${pct(productive.share)} of your habit completions in the last 4 weeks happened on ${productive.name}s (${productive.completions} of ${productive.totalCompletions}).`,
      factors: [
        { label: 'Share of completions', value: pct(productive.share) },
        { label: 'Productive-day weight', value: fmt(w) },
      ],
      baseScore: (0.35 + productive.share) * (isToday ? 1.3 : 1) * w,
      action: { kind: 'open-calendar', date: toDateKey(target), label: 'Open calendar' },
    },
  ];
}

function positiveFeedbackCandidates({ habits, state, today }: RecommendationContext): Candidate[] {
  const yesterday = shiftDateKey(today, -1);
  const consistent = habits.filter((h) => getRollingRate(h, yesterday) >= 0.8 || getRollingRate(h, today) >= 0.8);
  const threshold = Math.min(3, Math.max(2, habits.length));
  if (habits.length < 2 || consistent.length < threshold) return [];
  const w = state.weights.habitCompletionWeight;
  const names = consistent.slice(0, 3).map((h) => `“${h.name}”`).join(', ');
  return [
    {
      key: 'positive-feedback',
      type: 'positive-feedback',
      source: 'habitCompletion',
      title: `Great momentum: ${consistent.length} habits on track`,
      message: `You're hitting your weekly targets for ${names}${consistent.length > 3 ? ' and more' : ''}. Keep it up!`,
      explanation: `${consistent.length} of your ${habits.length} habits are at 80% or more of their weekly target. Consistent completion triggers positive feedback.`,
      factors: [
        { label: 'Habits on track', value: `${consistent.length}/${habits.length}` },
        { label: 'Completion weight', value: fmt(w) },
      ],
      baseScore: (0.7 + 0.1 * consistent.length) * w,
      action: { kind: 'acknowledge', label: 'Thanks!' },
    },
  ];
}

const GENERATORS = [
  habitFocusCandidates,
  smallerGoalCandidates,
  newsCategoryCandidates,
  productiveDayCandidates,
  positiveFeedbackCandidates,
];

/**
 * Generates ranked recommendations from user data and the current adaptive state.
 *
 * Results are ranked by score and diversified so one signal cannot crowd out the others.
 *
 * score = baseScore (signal strength × source weight × entity priority)
 *       × feedbackMultiplier (past accepts / dismissals / ignores of this recommendation)
 */
export function generateRecommendations(context: RecommendationContext): Recommendation[] {
  const { state, today, limit = C.maxRecommendations } = context;
  const ranked = GENERATORS.flatMap((generate) => generate(context))
    .filter((c) => getFeedback(state, c.key).lastActionDate !== today)
    .map(({ baseScore, factors, ...rest }) => {
      const multiplier = feedbackMultiplier(state, rest.key);
      const feedbackFactors =
        multiplier !== 1 ? [...factors, { label: 'Your feedback', value: fmt(multiplier) }] : factors;
      return { ...rest, factors: feedbackFactors, score: round(baseScore * multiplier, 3) };
    })
    .filter((r) => r.score >= C.minScore)
    .sort((a, b) => b.score - a.score);
  return diversify(ranked, limit);
}

/** Picks the best recommendation of each type first, then fills remaining slots by score. */
export function diversify(ranked: Recommendation[], limit: number): Recommendation[] {
  const seen = new Set<string>();
  const firstOfType = ranked.filter((r) => !seen.has(r.type) && seen.add(r.type));
  const picked = new Set(firstOfType.slice(0, limit));
  for (const r of ranked) if (picked.size < limit) picked.add(r);
  return ranked.filter((r) => picked.has(r));
}
