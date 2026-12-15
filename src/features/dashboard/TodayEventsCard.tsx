import { Link } from 'react-router';
import { CalendarDays, CalendarPlus } from 'lucide-react';
import { getEventsForDate } from '@/services/calendar';
import { useEventStore } from '@/store';
import { buttonClasses, Card, CardHeader, EmptyState } from '@/components/common';
import { EventRow } from '@/features/calendar/EventChip';

export function TodayEventsCard({ today }: { today: string }) {
  const events = useEventStore((s) => s.events);
  const todays = getEventsForDate(events, today);
  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Today's schedule"
        subtitle={todays.length ? `${todays.length} event${todays.length === 1 ? '' : 's'}` : 'Free day'}
        icon={<CalendarDays className="size-4" />}
        action={
          <Link to="/calendar" className="text-[13px] font-medium text-indigo-600 hover:text-indigo-700">
            Calendar
          </Link>
        }
      />
      <div className="flex flex-col gap-0.5 px-3 pb-3 pt-2">
        {todays.length ? (
          todays.map((e) => <EventRow key={e.id} event={e} />)
        ) : (
          <EmptyState
            compact
            icon={<CalendarPlus className="size-5" />}
            title="No events today"
            description="Your calendar is clear. Block time for what matters."
            action={
              <Link to="/calendar" className={buttonClasses('secondary', 'sm')}>
                Plan your day
              </Link>
            }
          />
        )}
      </div>
    </Card>
  );
}
