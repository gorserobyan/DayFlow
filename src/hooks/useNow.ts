import { useEffect, useState } from 'react';
import { toDateKey } from '@/utils/date';

/** Current time, refreshed every `intervalMs`. */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Today's date key; re-renders when the day rolls over. */
export function useToday(): string {
  return toDateKey(useNow());
}
