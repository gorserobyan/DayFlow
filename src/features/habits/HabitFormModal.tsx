import { useState, type FormEvent } from 'react';
import { HABIT_COLORS, HABIT_ICONS, type Habit, type HabitInput } from '@/types';
import { validateHabitInput } from '@/services/habits';
import { Button, Field, Modal, TextInput } from '@/components/common';
import { cn } from '@/utils/cn';
import { HABIT_COLOR_STYLES, HABIT_ICON_COMPONENTS } from './habitStyles';

interface HabitFormModalProps {
  open: boolean;
  habit: Habit | null;
  onClose: () => void;
  onSubmit: (input: HabitInput) => void;
}

const EMPTY: HabitInput = { name: '', description: '', icon: 'book', color: 'indigo', targetDaysPerWeek: 7 };

/** Form state is initialised on mount — render with a fresh `key` per opening. */
export function HabitFormModal({ open, habit, onClose, onSubmit }: HabitFormModalProps) {
  const [values, setValues] = useState<HabitInput>(() =>
    habit
      ? { name: habit.name, description: habit.description, icon: habit.icon, color: habit.color, targetDaysPerWeek: habit.targetDaysPerWeek }
      : EMPTY,
  );
  const [errors, setErrors] = useState<ReturnType<typeof validateHabitInput>>({});
  const set = <K extends keyof HabitInput>(key: K, value: HabitInput[K]) => setValues((v) => ({ ...v, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateHabitInput(values);
    setErrors(found);
    if (!Object.keys(found).length) onSubmit(values);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={habit ? 'Edit habit' : 'New habit'}
      description="Small, specific habits are the easiest to keep."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="habit-form">
            {habit ? 'Save changes' : 'Create habit'}
          </Button>
        </>
      }
    >
      <form id="habit-form" onSubmit={submit} className="grid gap-4" noValidate>
        <Field label="Name" error={errors.name}>
          {(p) => <TextInput {...p} value={values.name} error={errors.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Meditate 10 minutes" data-autofocus />}
        </Field>
        <Field label="Description">
          {(p) => <TextInput {...p} value={values.description} onChange={(e) => set('description', e.target.value)} placeholder="Optional" />}
        </Field>
        <fieldset>
          <legend className="mb-1.5 text-[13px] font-medium text-zinc-700">
            Target: <span className="tabular-nums">{values.targetDaysPerWeek}</span> day{values.targetDaysPerWeek === 1 ? '' : 's'} per week
          </legend>
          <div className="grid grid-cols-7 gap-1.5" role="radiogroup" aria-label="Days per week">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={values.targetDaysPerWeek === n}
                onClick={() => set('targetDaysPerWeek', n)}
                className={cn(
                  'h-9 rounded-lg text-sm font-medium tabular-nums ring-1 ring-inset transition',
                  values.targetDaysPerWeek === n ? 'bg-indigo-600 text-white ring-indigo-600' : 'ring-zinc-200 hover:bg-zinc-50',
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1.5 text-[13px] font-medium text-zinc-700">Icon</legend>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Icon">
            {HABIT_ICONS.map((icon) => {
              const Icon = HABIT_ICON_COMPONENTS[icon];
              const active = values.icon === icon;
              return (
                <button
                  key={icon}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={icon}
                  onClick={() => set('icon', icon)}
                  className={cn('flex size-9 items-center justify-center rounded-lg ring-1 ring-inset transition', active ? cn(HABIT_COLOR_STYLES[values.color].soft, 'ring-current') : 'text-zinc-500 ring-zinc-200 hover:bg-zinc-50')}
                >
                  <Icon className="size-4" />
                </button>
              );
            })}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1.5 text-[13px] font-medium text-zinc-700">Color</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Color">
            {HABIT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                role="radio"
                aria-checked={values.color === color}
                aria-label={color}
                onClick={() => set('color', color)}
                className={cn('size-7 rounded-full ring-offset-2 transition', HABIT_COLOR_STYLES[color].swatch, values.color === color ? 'ring-2 ring-zinc-900' : 'hover:scale-110')}
              />
            ))}
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}
