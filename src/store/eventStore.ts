import { create } from 'zustand';
import type { CalendarEvent, CalendarEventInput } from '@/types';
import { createEvent, updateEvent } from '@/services/calendar';
import { loadValue, parseEvents, STORAGE_KEYS } from '@/services/storage';
import { createDemoEvents } from '@/data/demoData';
import { persistSlice } from './persist';

interface EventStore {
  events: CalendarEvent[];
  addEvent: (input: CalendarEventInput) => CalendarEvent;
  updateEvent: (id: string, input: CalendarEventInput) => void;
  deleteEvent: (id: string) => void;
  hydrate: () => void;
}

const load = () => loadValue(STORAGE_KEYS.events, parseEvents, () => createDemoEvents());

export const useEventStore = create<EventStore>()((set) => ({
  events: load(),
  addEvent: (input) => {
    const event = createEvent(input);
    set((s) => ({ events: [...s.events, event] }));
    return event;
  },
  updateEvent: (id, input) =>
    set((s) => ({ events: s.events.map((e) => (e.id === id ? updateEvent(e, input) : e)) })),
  deleteEvent: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id) })),
  hydrate: () => set({ events: load() }),
}));

persistSlice(useEventStore, STORAGE_KEYS.events, (s) => s.events);
