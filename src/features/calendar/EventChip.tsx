import type { CalendarEvent } from '@/types';
import { formatTime } from '@/utils/date';
import { cn } from '@/utils/cn';
import { EVENT_CATEGORY_STYLES } from './eventCategories';

export function EventChip({ event, onClick }: { event: CalendarEvent; onClick: (e: CalendarEvent) => void }) {
  const style = EVENT_CATEGORY_STYLES[event.category];
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick(event);
      }}
      className={cn('flex w-full items-center gap-1.5 truncate rounded-md px-1.5 py-0.5 text-left text-[11px] font-medium hover:brightness-95', style.chip)}
      title={`${event.title} · ${formatTime(event.startTime)}`}
    >
      <span className={cn('size-1.5 shrink-0 rounded-full', style.dot)} />
      <span className="truncate">{event.title}</span>
    </button>
  );
}

/** Row used in agenda lists (dashboard, selected-day panel). */
export function EventRow({ event, onClick }: { event: CalendarEvent; onClick?: (e: CalendarEvent) => void }) {
  const style = EVENT_CATEGORY_STYLES[event.category];
  const content = (
    <>
      <span className={cn('mt-1 h-9 w-1 shrink-0 rounded-full', style.dot)} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-zinc-900">{event.title}</p>
        <p className="truncate text-xs text-muted">
          {formatTime(event.startTime)} – {formatTime(event.endTime)}
          {event.description && ` · ${event.description}`}
        </p>
      </div>
      <span className={cn('hidden shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium sm:inline', style.chip)}>{style.label}</span>
    </>
  );
  if (!onClick) return <div className="flex items-start gap-3 rounded-xl p-2">{content}</div>;
  return (
    <button type="button" onClick={() => onClick(event)} className="flex w-full items-start gap-3 rounded-xl p-2 text-left transition hover:bg-zinc-50">
      {content}
    </button>
  );
}
