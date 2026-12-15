import { addMonths, addWeeks, endOfWeek, format, startOfWeek } from 'date-fns';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import type { CalendarEvent, CalendarEventInput, CalendarView } from '@/types';
import { useEventStore, usePreferencesStore } from '@/store';
import { useToday } from '@/hooks/useNow';
import { fromDateKey, isDateKey } from '@/utils/date';
import { Card, ConfirmDialog, PageHeader } from '@/components/common';
import { CalendarToolbar } from './CalendarToolbar';
import { DayAgenda } from './DayAgenda';
import { EventFormModal } from './EventFormModal';
import { EVENT_CATEGORY_STYLES } from './eventCategories';
import { MonthView } from './MonthView';
import { WeekView } from './WeekView';

interface EditorState {
  open: boolean;
  event: CalendarEvent | null;
  defaults: Partial<CalendarEventInput>;
  /** Changes on every opening so the form remounts with fresh values. */
  key: number;
}

export function CalendarPage() {
  const today = useToday();
  const [params] = useSearchParams();
  const initialDate = isDateKey(params.get('date')) ? (params.get('date') as string) : today;
  const { events, addEvent, updateEvent, deleteEvent } = useEventStore();
  const weekStartsOn = usePreferencesStore((s) => s.preferences.weekStartsOn);

  const [view, setView] = useState<CalendarView>('month');
  const [cursor, setCursor] = useState(() => fromDateKey(initialDate));
  const [selected, setSelected] = useState(initialDate);
  const [editor, setEditor] = useState<EditorState>({ open: false, event: null, defaults: {}, key: 0 });
  const [pendingDelete, setPendingDelete] = useState<CalendarEvent | null>(null);

  const step = (dir: 1 | -1) => setCursor((c) => (view === 'month' ? addMonths(c, dir) : addWeeks(c, dir)));
  const goToday = () => {
    setCursor(fromDateKey(today));
    setSelected(today);
  };
  const openCreate = (date: string = selected, startTime?: string) =>
    setEditor((s) => ({ open: true, event: null, defaults: { date, startTime }, key: s.key + 1 }));
  const openEdit = (event: CalendarEvent) => setEditor((s) => ({ open: true, event, defaults: {}, key: s.key + 1 }));
  const closeEditor = () => setEditor((s) => ({ ...s, open: false }));

  const handleSubmit = (input: CalendarEventInput) => {
    if (editor.event) updateEvent(editor.event.id, input);
    else addEvent(input);
    setSelected(input.date);
    setCursor(fromDateKey(input.date));
    closeEditor();
  };

  const title =
    view === 'month'
      ? format(cursor, 'MMMM yyyy')
      : `${format(startOfWeek(cursor, { weekStartsOn }), 'MMM d')} – ${format(endOfWeek(cursor, { weekStartsOn }), 'MMM d, yyyy')}`;

  return (
    <>
      <PageHeader
        title="Calendar"
        description="Plan your days. Select a day to see its agenda. Double-click a day, or click a time slot in week view, to add an event."
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden">
          <CalendarToolbar
            title={title}
            view={view}
            onViewChange={setView}
            onPrev={() => step(-1)}
            onNext={() => step(1)}
            onToday={goToday}
            onCreate={() => openCreate()}
          />
          {view === 'month' ? (
            <MonthView
              cursor={cursor}
              today={today}
              selected={selected}
              weekStartsOn={weekStartsOn}
              events={events}
              onSelectDay={setSelected}
              onCreate={openCreate}
              onEdit={openEdit}
            />
          ) : (
            <WeekView cursor={cursor} today={today} weekStartsOn={weekStartsOn} events={events} onCreate={openCreate} onEdit={openEdit} />
          )}
        </Card>
        <div className="flex flex-col gap-4">
          <DayAgenda dateKey={selected} today={today} events={events} onCreate={openCreate} onEdit={openEdit} />
          <Card className="p-4">
            <h3 className="text-[13px] font-semibold text-zinc-800">Categories</h3>
            <ul className="mt-2 grid grid-cols-2 gap-1.5 text-[13px] text-zinc-600">
              {Object.entries(EVENT_CATEGORY_STYLES).map(([key, s]) => (
                <li key={key} className="flex items-center gap-2">
                  <span className={`size-2 rounded-full ${s.dot}`} /> {s.label}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <EventFormModal
        key={editor.key}
        open={editor.open}
        event={editor.event}
        defaults={editor.defaults}
        onClose={closeEditor}
        onSubmit={handleSubmit}
        onDelete={(event) => setPendingDelete(event)}
      />
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete event?"
        message={pendingDelete && <>“{pendingDelete.title}” will be permanently removed.</>}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteEvent(pendingDelete.id);
          setPendingDelete(null);
          closeEditor();
        }}
      />
    </>
  );
}

