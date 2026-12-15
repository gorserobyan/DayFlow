import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { EVENT_CATEGORIES, type CalendarEvent, type CalendarEventInput } from '@/types';
import { validateEventInput, type EventErrors } from '@/services/calendar';
import { Button, Field, Modal, TextArea, TextInput } from '@/components/common';
import { cn } from '@/utils/cn';
import { EVENT_CATEGORY_STYLES } from './eventCategories';

/** Form state is initialised on mount — render with a fresh `key` per opening. */
interface EventFormModalProps {
  open: boolean;
  event: CalendarEvent | null;
  defaults: Partial<CalendarEventInput>;
  onClose: () => void;
  onSubmit: (input: CalendarEventInput) => void;
  onDelete: (event: CalendarEvent) => void;
}

function addHour(time: string): string {
  const [h, m] = time.split(':').map(Number);
  return `${String(Math.min(23, h + 1)).padStart(2, '0')}:${String(h >= 23 ? 59 : m).padStart(2, '0')}`;
}

function initialValues(event: CalendarEvent | null, defaults: Partial<CalendarEventInput>): CalendarEventInput {
  if (event) {
    const { title, description, date, startTime, endTime, category } = event;
    return { title, description, date, startTime, endTime, category };
  }
  const startTime = defaults.startTime ?? '09:00';
  return {
    title: '',
    description: '',
    date: defaults.date ?? '',
    startTime,
    endTime: defaults.endTime ?? addHour(startTime),
    category: defaults.category ?? 'work',
  };
}

export function EventFormModal({ open, event, defaults, onClose, onSubmit, onDelete }: EventFormModalProps) {
  const [values, setValues] = useState(() => initialValues(event, defaults));
  const [errors, setErrors] = useState<EventErrors>({});

  const set = <K extends keyof CalendarEventInput>(key: K, value: CalendarEventInput[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateEventInput(values);
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(values);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={event ? 'Edit event' : 'New event'}
      footer={
        <>
          {event && (
            <Button variant="ghost" className="mr-auto text-rose-600 hover:bg-rose-50 hover:text-rose-700" icon={<Trash2 className="size-4" />} onClick={() => onDelete(event)}>
              Delete
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="event-form">
            {event ? 'Save changes' : 'Create event'}
          </Button>
        </>
      }
    >
      <form id="event-form" onSubmit={submit} className="grid gap-4" noValidate>
        <Field label="Title" error={errors.title}>
          {(p) => <TextInput {...p} value={values.title} error={errors.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Design review" data-autofocus />}
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Date" error={errors.date}>
            {(p) => <TextInput {...p} type="date" value={values.date} error={errors.date} onChange={(e) => set('date', e.target.value)} />}
          </Field>
          <Field label="Start" error={errors.startTime}>
            {(p) => <TextInput {...p} type="time" value={values.startTime} error={errors.startTime} onChange={(e) => set('startTime', e.target.value)} />}
          </Field>
          <Field label="End" error={errors.endTime}>
            {(p) => <TextInput {...p} type="time" value={values.endTime} error={errors.endTime} onChange={(e) => set('endTime', e.target.value)} />}
          </Field>
        </div>
        <fieldset>
          <legend className="mb-1.5 text-[13px] font-medium text-zinc-700">Category</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Category">
            {EVENT_CATEGORIES.map((c) => {
              const style = EVENT_CATEGORY_STYLES[c];
              const active = values.category === c;
              return (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => set('category', c)}
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium ring-1 ring-inset transition',
                    active ? cn(style.chip, 'ring-current') : 'text-zinc-600 ring-zinc-200 hover:bg-zinc-50',
                  )}
                >
                  <span className={cn('size-2 rounded-full', style.dot)} />
                  {style.label}
                </button>
              );
            })}
          </div>
        </fieldset>
        <Field label="Description">
          {(p) => <TextArea {...p} value={values.description} onChange={(e) => set('description', e.target.value)} placeholder="Optional notes" rows={3} />}
        </Field>
      </form>
    </Modal>
  );
}
