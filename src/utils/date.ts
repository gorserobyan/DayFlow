import { addDays, format, parseISO, isValid } from 'date-fns';

export const DATE_KEY_FORMAT = 'yyyy-MM-dd';

/** Local-date key (`yyyy-MM-dd`). All day-level data in DayFlow is keyed this way. */
export function toDateKey(date: Date): string {
  return format(date, DATE_KEY_FORMAT);
}

/** Parses a `yyyy-MM-dd` key into a local Date at midnight. */
export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function todayKey(now: Date = new Date()): string {
  return toDateKey(now);
}

export function shiftDateKey(key: string, days: number): string {
  return toDateKey(addDays(fromDateKey(key), days));
}

export function isDateKey(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value));
}

export function isTimeString(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/** Inclusive list of date keys from `start` to `end`. */
export function dateKeyRange(start: string, end: string): string[] {
  const keys: string[] = [];
  for (let k = start; k <= end; k = shiftDateKey(k, 1)) keys.push(k);
  return keys;
}

export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  return format(new Date(2000, 0, 1, h, m), 'h:mm a');
}

export function greetingFor(date: Date): string {
  const h = date.getHours();
  if (h < 5) return 'Good night';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}
