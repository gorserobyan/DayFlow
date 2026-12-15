import { create } from 'zustand';
import type { AdaptiveState, Habit, InteractionEvent, InteractionRecord, Recommendation } from '@/types';
import {
  ADAPTIVE_CONFIG,
  applyInteraction,
  createDefaultAdaptiveState,
  detectMissedHabits,
  recordImpressions,
} from '@/services/adaptive';
import { createAdaptiveParser, loadValue, parseInteractions, STORAGE_KEYS } from '@/services/storage';
import { shiftDateKey, todayKey } from '@/utils/date';
import { createId } from '@/utils/id';
import { persistSlice } from './persist';

interface AdaptiveStore {
  adaptive: AdaptiveState;
  history: InteractionRecord[];
  /** Applies one or more interactions to the adaptive state and logs them. */
  track: (...events: InteractionEvent[]) => void;
  recordImpressions: (shown: Pick<Recommendation, 'key' | 'source'>[]) => void;
  /** Detects misses for days elapsed since the last evaluation and adapts to them. */
  evaluateMissedHabits: (habits: Habit[]) => void;
  forgetHabit: (habitId: string) => void;
  /** Restores default adaptation parameters. Events, habits and news data are untouched. */
  resetAdaptation: () => void;
  hydrate: () => void;
}

// On first launch, start evaluating misses from today so seeded demo history is not counted retroactively.
const defaultAdaptive = () => createDefaultAdaptiveState(shiftDateKey(todayKey(), -1));
const parseAdaptive = createAdaptiveParser(defaultAdaptive);

const load = () => ({
  adaptive: loadValue(STORAGE_KEYS.adaptive, parseAdaptive, defaultAdaptive),
  history: loadValue(STORAGE_KEYS.interactions, parseInteractions, () => []),
});

function toRecords(events: InteractionEvent[], now: Date): InteractionRecord[] {
  return events.map((e) => ({ ...e, id: createId('ix'), timestamp: now.toISOString() }));
}

export const useAdaptiveStore = create<AdaptiveStore>()((set, get) => ({
  ...load(),

  track: (...events) => {
    if (!events.length) return;
    const now = new Date();
    const today = todayKey(now);
    set(({ adaptive, history }) => ({
      adaptive: events.reduce((state, e) => applyInteraction(state, e, now, today), adaptive),
      history: [...history, ...toRecords(events, now)].slice(-ADAPTIVE_CONFIG.historyLimit),
    }));
  },

  recordImpressions: (shown) => {
    const result = recordImpressions(get().adaptive, shown, todayKey());
    set({ adaptive: result.state });
    get().track(...result.ignored);
  },

  evaluateMissedHabits: (habits) => {
    const today = todayKey();
    const { adaptive } = get();
    const yesterday = shiftDateKey(today, -1);
    if (adaptive.lastEvaluatedDate && adaptive.lastEvaluatedDate >= yesterday) return;
    const missed = detectMissedHabits(habits, adaptive.lastEvaluatedDate, today);
    get().track(...missed);
    set((s) => ({ adaptive: { ...s.adaptive, lastEvaluatedDate: yesterday } }));
  },

  forgetHabit: (habitId) =>
    set(({ adaptive }) => {
      const habitPriority = { ...adaptive.habitPriority };
      delete habitPriority[habitId];
      return { adaptive: { ...adaptive, habitPriority } };
    }),

  resetAdaptation: () => get().track({ type: 'adaptation_reset' }),

  hydrate: () => set(load()),
}));

persistSlice(useAdaptiveStore, STORAGE_KEYS.adaptive, (s) => s.adaptive);
persistSlice(useAdaptiveStore, STORAGE_KEYS.interactions, (s) => s.history);
