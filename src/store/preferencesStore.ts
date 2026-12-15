import { create } from 'zustand';
import type { UserPreferences } from '@/types';
import { loadValue, parsePreferences, STORAGE_KEYS } from '@/services/storage';
import { persistSlice } from './persist';

interface PreferencesStore {
  preferences: UserPreferences;
  updatePreferences: (changes: Partial<UserPreferences>) => void;
  hydrate: () => void;
}

const load = () => loadValue(STORAGE_KEYS.preferences, parsePreferences, () => ({ name: '', weekStartsOn: 1 as const }));

export const usePreferencesStore = create<PreferencesStore>()((set) => ({
  preferences: load(),
  updatePreferences: (changes) => set((s) => ({ preferences: { ...s.preferences, ...changes } })),
  hydrate: () => set({ preferences: load() }),
}));

persistSlice(usePreferencesStore, STORAGE_KEYS.preferences, (s) => s.preferences);
