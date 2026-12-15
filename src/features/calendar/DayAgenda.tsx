import { format } from 'date-fns';
import { CalendarPlus, CalendarX2 } from 'lucide-react';
import type { CalendarEvent } from '@/types';
import { getEventsForDate } from '@/services/calendar';
import { fromDateKey } from '@/utils/date';
import { Button, Card, EmptyState } from '@/components/common';
import { EventRow } from './EventChip';

interface DayAgendaProps {
  dateKey: string;
  today: string;
  events: CalendarEvent[];
  onCreate: (dateKey: string) => void;
  onEdit: (event: CalendarEvent) => void;
}

export function DayAgenda({ dateKey, today, events, onCreate, onEdit }: DayAgendaProps) {
  const dayEvents = getEventsForDate(events, dateKey);
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">{dateKey === today ? 'Today' : format(fromDateKey(dateKey), 'EEEE')}</p>
          <h3 className="text-base font-semibold tracking-tight">{format(fromDateKey(dateKey), 'MMMM d, yyyy')}</h3>
        </div>
        <Button size="sm" variant="secondary" icon={<CalendarPlus className="size-4" />} onClick={() => onCreate(dateKey)}>
          Add
        </Button>
      </div>
      <div className="mt-3 flex flex-col gap-1">
        {dayEvents.length ? (
          dayEvents.map((e) => <EventRow key={e.id} event={e} onClick={onEdit} />)
        ) : (
          <EmptyState compact icon={<CalendarX2 className="size-5" />} title="Nothing scheduled" description="Enjoy the free time, or add an event." />
        )}
      </div>
    </Card>
  );
}
