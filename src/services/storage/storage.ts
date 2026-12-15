/**
 * Thin, safe wrapper around `localStorage`.
 *
 * - Every key is namespaced and versioned (`dayflow:v1:<key>`).
 * - Reads never throw: missing keys, malformed JSON, or data that fails the
 *   provided parser fall back to a default value.
 * - Writes never throw (quota errors, private mode, SSR) — they are logged instead.
 */
export const STORAGE_PREFIX = 'dayflow:v1:';

export const STORAGE_KEYS = {
  events: 'events',
  habits: 'habits',
  news: 'news',
  preferences: 'preferences',
  adaptive: 'adaptive',
  interactions: 'interactions',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

/** Converts unknown JSON into `T`, or returns `null` when the data is unusable. */
export type Parser<T> = (raw: unknown) => T | null;

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function fullKey(key: StorageKey): string {
  return STORAGE_PREFIX + key;
}

export function hasStoredValue(key: StorageKey): boolean {
  return getStorage()?.getItem(fullKey(key)) != null;
}

/**
 * Loads a value. `fallback` is used when the key is missing (first launch → demo
 * data) or when the stored value is corrupt.
 */
export function loadValue<T>(key: StorageKey, parse: Parser<T>, fallback: () => T): T {
  const raw = getStorage()?.getItem(fullKey(key));
  if (raw == null) return fallback();
  try {
    const parsed = parse(JSON.parse(raw));
    if (parsed !== null) return parsed;
    console.warn(`[storage] Invalid data for "${key}", using defaults.`);
  } catch {
    console.warn(`[storage] Corrupt JSON for "${key}", using defaults.`);
  }
  return fallback();
}

export function saveValue<T>(key: StorageKey, value: T): void {
  try {
    getStorage()?.setItem(fullKey(key), JSON.stringify(value));
  } catch (error) {
    console.error(`[storage] Failed to save "${key}"`, error);
  }
}

export function removeValue(key: StorageKey): void {
  getStorage()?.removeItem(fullKey(key));
}
