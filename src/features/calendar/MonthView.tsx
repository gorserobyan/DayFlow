import { format, isSameMonth } from 'date-fns';
import { useMemo } from 'react';
import type { CalendarEvent } from '@/types';
import { getMonthGrid, groupEventsByDate } from '@/services/calendar';
import { toDateKey } from '@/utils/date';
import { cn } from '@/utils/cn';
import { EventChip } from './EventChip';
import { EVENT_CATEGORY_STYLES } from './eventCategories';

interface MonthViewProps {
  cursor: Date;
  today: string;
  selected: string;
  weekStartsOn: 0 | 1;
  events: CalendarEvent[];
  onSelectDay: (dateKey: string) => void;
  onCreate: (dateKey: string) => void;
  onEdit: (event: CalendarEvent) => void;
}

const MAX_VISIBLE = 3;

export function MonthView({ cursor, today, selected, weekStartsOn, events, onSelectDay, onCreate, onEdit }: MonthViewProps) {
  const days = useMemo(() => getMonthGrid(cursor, weekStartsOn), [cursor, weekStartsOn]);
  const byDate = useMemo(() => groupEventsByDate(events), [events]);

  return (
    <div>
      <div className="grid grid-cols-7 border-b border-line">
        {days.slice(0, 7).map((d) => (
          <div key={d.toISOString()} className="py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
            <span className="sm:hidden">{format(d, 'EEEEE')}</span>
            <span className="hidden sm:inline">{format(d, 'EEE')}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7" role="grid" aria-label={format(cursor, 'MMMM yyyy')}>
        {days.map((day) => {
          const key = toDateKey(day);
          const dayEvents = byDate.get(key) ?? [];
          const isToday = key === today;
          const inMonth = isSameMonth(day, cursor);
          return (
            <div
              key={key}
              role="gridcell"
              aria-selected={key === selected}
              aria-label={`${format(day, 'EEEE, MMMM d')}, ${dayEvents.length} events`}
              tabIndex={0}
              onClick={() => onSelectDay(key)}
              onDoubleClick={() => onCreate(key)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSelectDay(key);
              }}
              className={cn(
                'group relative min-h-16 cursor-pointer border-b border-r border-line p-1.5 transition-colors sm:min-h-28 [&:nth-child(7n)]:border-r-0',
                !inMonth && 'bg-zinc-50/60',
                key === selected ? 'bg-indigo-50/50' : 'hover:bg-zinc-50',
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    'flex size-7 items-center justify-center rounded-full text-[13px] tabular-nums',
                    isToday ? 'bg-indigo-600 font-semibold text-white' : inMonth ? 'text-zinc-800' : 'text-zinc-400',
                  )}
                >
                  {format(day, 'd')}
                </span>
                <button
                  type="button"
                  aria-label={`Add event on ${format(day, 'MMMM d')}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onCreate(key);
                  }}
                  className="hidden size-6 items-center justify-center rounded-md text-zinc-400 opacity-0 hover:bg-white hover:text-indigo-600 group-hover:opacity-100 sm:flex"
                >
                  +
                </button>
              </div>
              {/* Phones: colored dots. Larger screens: event chips. */}
              <div className="mt-1 flex flex-wrap gap-0.5 sm:hidden">
                {dayEvents.slice(0, 4).map((e) => (
                  <span key={e.id} className={cn('size-1.5 rounded-full', EVENT_CATEGORY_STYLES[e.category].dot)} />
                ))}
              </div>
              <div className="mt-1 hidden flex-col gap-0.5 sm:flex">
                {dayEvents.slice(0, MAX_VISIBLE).map((e) => (
                  <EventChip key={e.id} event={e} onClick={onEdit} />
                ))}
                {dayEvents.length > MAX_VISIBLE && (
                  <span className="px-1.5 text-[11px] font-medium text-muted">+{dayEvents.length - MAX_VISIBLE} more</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
