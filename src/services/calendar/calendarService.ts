import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import type { CalendarEvent, CalendarEventInput } from '@/types';
import { isDateKey, isTimeString, timeToMinutes } from '@/utils/date';
import { createId } from '@/utils/id';

export type EventErrors = Partial<Record<keyof CalendarEventInput, string>>;

export function validateEventInput(input: CalendarEventInput): EventErrors {
  const errors: EventErrors = {};
  if (!input.title.trim()) errors.title = 'Title is required.';
  else if (input.title.length > 100) errors.title = 'Keep the title under 100 characters.';
  if (!isDateKey(input.date)) errors.date = 'Pick a valid date.';
  if (!isTimeString(input.startTime)) errors.startTime = 'Pick a start time.';
  if (!isTimeString(input.endTime)) errors.endTime = 'Pick an end time.';
  else if (isTimeString(input.startTime) && timeToMinutes(input.endTime) <= timeToMinutes(input.startTime)) {
    errors.endTime = 'End time must be after start time.';
  }
  return errors;
}

export function isValidEventInput(input: CalendarEventInput): boolean {
  return Object.keys(validateEventInput(input)).length === 0;
}

function normalize(input: CalendarEventInput): CalendarEventInput {
  return { ...input, title: input.title.trim(), description: input.description.trim() };
}

export function createEvent(input: CalendarEventInput, now: Date = new Date()): CalendarEvent {
  if (!isValidEventInput(input)) throw new Error('Invalid event input');
  const timestamp = now.toISOString();
  return { id: createId('evt'), ...normalize(input), createdAt: timestamp, updatedAt: timestamp };
}

export function updateEvent(event: CalendarEvent, changes: CalendarEventInput, now: Date = new Date()): CalendarEvent {
  if (!isValidEventInput(changes)) throw new Error('Invalid event input');
  return { ...event, ...normalize(changes), updatedAt: now.toISOString() };
}

export function compareEvents(a: CalendarEvent, b: CalendarEvent): number {
  return a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime) || a.title.localeCompare(b.title);
}

export function getEventsForDate(events: CalendarEvent[], dateKey: string): CalendarEvent[] {
  return events.filter((e) => e.date === dateKey).sort(compareEvents);
}

export function groupEventsByDate(events: CalendarEvent[]): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const event of [...events].sort(compareEvents)) {
    const list = map.get(event.date) ?? [];
    list.push(event);
    map.set(event.date, list);
  }
  return map;
}

export function getMonthGrid(date: Date, weekStartsOn: 0 | 1): Date[] {
  return eachDayOfInterval({
    start: startOfWeek(startOfMonth(date), { weekStartsOn }),
    end: endOfWeek(endOfMonth(date), { weekStartsOn }),
  });
}

export function getWeekDays(date: Date, weekStartsOn: 0 | 1): Date[] {
  const start = startOfWeek(date, { weekStartsOn });
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export interface PositionedEvent {
  event: CalendarEvent;
  column: number;
  columns: number;
}

/**
 * Lays out a day's events for a time grid: overlapping events are placed in
 * side-by-side columns, non-overlapping clusters use the full width.
 */
export function layoutDayEvents(events: CalendarEvent[]): PositionedEvent[] {
  const sorted = [...events].sort(compareEvents);
  const result: PositionedEvent[] = [];
  let cluster: PositionedEvent[] = [];
  let columnEnds: number[] = [];
  let clusterEnd = -1;

  const flush = () => {
    for (const item of cluster) item.columns = columnEnds.length;
    result.push(...cluster);
    cluster = [];
    columnEnds = [];
  };

  for (const event of sorted) {
    const start = timeToMinutes(event.startTime);
    const end = timeToMinutes(event.endTime);
    if (start >= clusterEnd) flush();
    let column = columnEnds.findIndex((colEnd) => colEnd <= start);
    if (column === -1) {
      column = columnEnds.length;
      columnEnds.push(end);
    } else {
      columnEnds[column] = end;
    }
    cluster.push({ event, column, columns: 1 });
    clusterEnd = Math.max(start >= clusterEnd ? end : clusterEnd, end);
  }
  flush();
  return result;
}
