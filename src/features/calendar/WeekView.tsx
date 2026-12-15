import { format } from 'date-fns';
import { useEffect, useMemo, useRef } from 'react';
import type { CalendarEvent } from '@/types';
import { getEventsForDate, getWeekDays, layoutDayEvents } from '@/services/calendar';
import { formatTime, timeToMinutes, toDateKey } from '@/utils/date';
import { cn } from '@/utils/cn';
import { EVENT_CATEGORY_STYLES } from './eventCategories';

interface WeekViewProps {
  cursor: Date;
  today: string;
  weekStartsOn: 0 | 1;
  events: CalendarEvent[];
  onCreate: (dateKey: string, startTime?: string) => void;
  onEdit: (event: CalendarEvent) => void;
}

const HOUR_HEIGHT = 48;
const HOURS = Array.from({ length: 24 }, (_, h) => h);

export function WeekView({ cursor, today, weekStartsOn, events, onCreate, onEdit }: WeekViewProps) {
  const days = useMemo(() => getWeekDays(cursor, weekStartsOn), [cursor, weekStartsOn]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 7 * HOUR_HEIGHT;
  }, []);

  return (
    <div className="overflow-x-auto scrollbar-thin">
      <div className="min-w-[720px]">
        <div className="grid grid-cols-[56px_repeat(7,1fr)] border-b border-line">
          <div />
          {days.map((d) => {
            const isToday = toDateKey(d) === today;
            return (
              <div key={d.toISOString()} className="py-2 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">{format(d, 'EEE')}</p>
                <p
                  className={cn(
                    'mx-auto mt-0.5 flex size-8 items-center justify-center rounded-full text-sm font-semibold tabular-nums',
                    isToday ? 'bg-indigo-600 text-white' : 'text-zinc-800',
                  )}
                >
                  {format(d, 'd')}
                </p>
              </div>
            );
          })}
        </div>
        <div ref={scrollRef} className="h-[600px] overflow-y-auto scrollbar-thin">
          <div className="relative grid grid-cols-[56px_repeat(7,1fr)]" style={{ height: HOUR_HEIGHT * 24 }}>
            <div className="relative">
              {HOURS.map((h) => (
                <span key={h} className="absolute right-2 -translate-y-1/2 text-[10px] text-zinc-400" style={{ top: h * HOUR_HEIGHT }}>
                  {h === 0 ? '' : format(new Date(2000, 0, 1, h), 'h a')}
                </span>
              ))}
            </div>
            {days.map((d) => {
              const key = toDateKey(d);
              const positioned = layoutDayEvents(getEventsForDate(events, key));
              return (
                <div key={key} className={cn('relative border-l border-line', key === today && 'bg-indigo-50/30')}>
                  {HOURS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      aria-label={`Add event ${format(d, 'MMM d')} at ${h}:00`}
                      onClick={() => onCreate(key, `${String(h).padStart(2, '0')}:00`)}
                      className="block w-full border-b border-zinc-100 hover:bg-zinc-50"
                      style={{ height: HOUR_HEIGHT }}
                    />
                  ))}
                  {positioned.map(({ event, column, columns }) => {
                    const start = timeToMinutes(event.startTime);
                    const end = timeToMinutes(event.endTime);
                    const style = EVENT_CATEGORY_STYLES[event.category];
                    const height = Math.max(20, ((end - start) / 60) * HOUR_HEIGHT - 2);
                    return (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => onEdit(event)}
                        title={`${event.title} · ${formatTime(event.startTime)}–${formatTime(event.endTime)}`}
                        className={cn('absolute overflow-hidden rounded-md border-l-[3px] px-1.5 py-1 text-left text-[11px] leading-tight shadow-sm hover:brightness-95', style.block)}
                        style={{
                          top: (start / 60) * HOUR_HEIGHT + 1,
                          height,
                          left: `calc(${(column / columns) * 100}% + 2px)`,
                          width: `calc(${100 / columns}% - 4px)`,
                        }}
                      >
                        <p className="truncate font-semibold">{event.title}</p>
                        {height >= 36 && <p className="truncate opacity-75">{formatTime(event.startTime)}</p>}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
