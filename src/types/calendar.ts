export const EVENT_CATEGORIES = ['work', 'personal', 'health', 'social', 'learning', 'other'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

/** A calendar event. Dates are local `yyyy-MM-dd` keys, times are `HH:mm`. */
export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  category: EventCategory;
  createdAt: string;
  updatedAt: string;
}

export type CalendarEventInput = Pick<
  CalendarEvent,
  'title' | 'description' | 'date' | 'startTime' | 'endTime' | 'category'
>;

export type CalendarView = 'month' | 'week';
