import { create } from 'zustand';
import type { Habit, HabitInput } from '@/types';
import { createHabit, isCompletedOn, normalizeHabitInput, toggleCompletion } from '@/services/habits';
import { loadValue, parseHabits, STORAGE_KEYS } from '@/services/storage';
import { createDemoHabits } from '@/data/demoData';
import { todayKey } from '@/utils/date';
import { useAdaptiveStore } from './adaptiveStore';
import { persistSlice } from './persist';

interface HabitStore {
  habits: Habit[];
  addHabit: (input: HabitInput) => Habit;
  updateHabit: (id: string, input: HabitInput) => void;
  setTarget: (id: string, targetDaysPerWeek: number) => void;
  deleteHabit: (id: string) => void;
  /** Toggles completion for a day (default: today) and feeds the adaptive engine. */
  toggleCompletion: (id: string, dateKey?: string) => void;
  hydrate: () => void;
}

const load = () => loadValue(STORAGE_KEYS.habits, parseHabits, () => createDemoHabits());

export const useHabitStore = create<HabitStore>()((set, get) => ({
  habits: load(),

  addHabit: (input) => {
    const habit = createHabit(input);
    set((s) => ({ habits: [...s.habits, habit] }));
    return habit;
  },

  updateHabit: (id, input) =>
    set((s) => ({ habits: s.habits.map((h) => (h.id === id ? { ...h, ...normalizeHabitInput(input) } : h)) })),

  setTarget: (id, targetDaysPerWeek) =>
    set((s) => ({
      habits: s.habits.map((h) =>
        h.id === id ? { ...h, targetDaysPerWeek: Math.min(7, Math.max(1, Math.round(targetDaysPerWeek))) } : h,
      ),
    })),

  deleteHabit: (id) => {
    set((s) => ({ habits: s.habits.filter((h) => h.id !== id) }));
    useAdaptiveStore.getState().forgetHabit(id);
  },

  toggleCompletion: (id, dateKey = todayKey()) => {
    const habit = get().habits.find((h) => h.id === id);
    if (!habit) return;
    const wasCompleted = isCompletedOn(habit, dateKey);
    set((s) => ({ habits: s.habits.map((h) => (h.id === id ? toggleCompletion(h, dateKey) : h)) }));
    useAdaptiveStore
      .getState()
      .track({ type: wasCompleted ? 'habit_uncompleted' : 'habit_completed', habitId: id, date: dateKey });
  },

  hydrate: () => set({ habits: load() }),
}));

persistSlice(useHabitStore, STORAGE_KEYS.habits, (s) => s.habits);
