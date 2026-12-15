import type { StoreApi } from 'zustand';
import { hasStoredValue, saveValue, type StorageKey } from '@/services/storage';

/**
 * Writes the selected slice of a store to localStorage whenever it changes.
 * Seeded defaults are written immediately on first launch so generated IDs stay stable.
 */
export function persistSlice<S, P>(store: StoreApi<S>, key: StorageKey, select: (state: S) => P): void {
  let previous = select(store.getState());
  if (!hasStoredValue(key)) saveValue(key, previous);
  store.subscribe((state) => {
    const next = select(state);
    if (!shallowEqual(previous, next)) {
      previous = next;
      saveValue(key, next);
    }
  });
}

function shallowEqual<T>(a: T, b: T): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  const ka = Object.keys(a) as (keyof T)[];
  const kb = Object.keys(b) as (keyof T)[];
  return ka.length === kb.length && ka.every((k) => Object.is(a[k], b[k]));
}
