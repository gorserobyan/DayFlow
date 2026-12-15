import { describe, expect, it } from 'vitest';
import { makeEventInput, TODAY } from '@/test/factories';
import type { CalendarEvent } from '@/types';
import { createEvent, getEventsForDate, getMonthGrid, layoutDayEvents, updateEvent, validateEventInput } from './calendarService';

describe('calendar event creation', () => {
  it('creates an event with id and timestamps, trimming text', () => {
    const event = createEvent(makeEventInput({ title: '  Planning  ' }), new Date('2026-03-12T08:00:00Z'));
    expect(event.id).toMatch(/^evt_/);
    expect(event.title).toBe('Planning');
    expect(event.createdAt).toBe('2026-03-12T08:00:00.000Z');
    expect(event.updatedAt).toBe(event.createdAt);
  });

  it('rejects invalid input', () => {
    expect(validateEventInput(makeEventInput({ title: ' ' })).title).toBeDefined();
    expect(validateEventInput(makeEventInput({ startTime: '11:00', endTime: '10:30' })).endTime).toMatch(/after start/);
    expect(validateEventInput(makeEventInput({ date: '2026-13-40' })).date).toBeDefined();
    expect(() => createEvent(makeEventInput({ title: '' }))).toThrow();
  });
});

describe('calendar event editing', () => {
  it('updates fields and bumps updatedAt while keeping id and createdAt', () => {
    const original = createEvent(makeEventInput(), new Date('2026-03-12T08:00:00Z'));
    const edited = updateEvent(
      original,
      makeEventInput({ title: 'Retro', category: 'social', startTime: '14:00', endTime: '15:00' }),
      new Date('2026-03-12T09:00:00Z'),
    );
    expect(edited).toMatchObject({ id: original.id, createdAt: original.createdAt, title: 'Retro', category: 'social', startTime: '14:00' });
    expect(edited.updatedAt).toBe('2026-03-12T09:00:00.000Z');
  });

  it('refuses invalid edits', () => {
    const original = createEvent(makeEventInput());
    expect(() => updateEvent(original, makeEventInput({ endTime: '09:00' }))).toThrow();
  });
});

describe('calendar queries & layout', () => {
  const ev = (id: string, startTime: string, endTime: string, date = TODAY): CalendarEvent => ({
    ...createEvent(makeEventInput({ startTime, endTime, date })),
    id,
  });

  it('returns a day’s events sorted by start time', () => {
    const events = [ev('b', '12:00', '13:00'), ev('a', '08:00', '09:00'), ev('x', '08:00', '09:00', '2026-03-13')];
    expect(getEventsForDate(events, TODAY).map((e) => e.id)).toEqual(['a', 'b']);
  });

  it('builds a full-week month grid', () => {
    const grid = getMonthGrid(new Date(2026, 2, 12), 1);
    expect(grid.length % 7).toBe(0);
    expect(grid[0].getDay()).toBe(1); // Monday
  });

  it('places overlapping events side by side', () => {
    const layout = layoutDayEvents([ev('a', '09:00', '10:30'), ev('b', '10:00', '11:00'), ev('c', '12:00', '13:00')]);
    const byId = Object.fromEntries(layout.map((p) => [p.event.id, p]));
    expect(byId.a).toMatchObject({ column: 0, columns: 2 });
    expect(byId.b).toMatchObject({ column: 1, columns: 2 });
    expect(byId.c).toMatchObject({ column: 0, columns: 1 });
  });
});
