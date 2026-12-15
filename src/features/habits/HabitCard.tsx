import { format } from 'date-fns';
import { Flame, Pencil, Trash2 } from 'lucide-react';
import type { Habit } from '@/types';
import { countCompletionsBetween, getCurrentStreak, getLongestStreak, isCompletedOn } from '@/services/habits';
import { dateKeyRange, fromDateKey, shiftDateKey } from '@/utils/date';
import { cn } from '@/utils/cn';
import { Card, IconButton, ProgressBar } from '@/components/common';
import { HabitCheckButton } from './HabitCheckButton';
import { HABIT_COLOR_STYLES, HABIT_ICON_COMPONENTS } from './habitStyles';

interface HabitCardProps {
  habit: Habit;
  today: string;
  onToggle: (habitId: string, dateKey: string) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
}

export function HabitCard({ habit, today, onToggle, onEdit, onDelete }: HabitCardProps) {
  const Icon = HABIT_ICON_COMPONENTS[habit.icon];
  const color = HABIT_COLOR_STYLES[habit.color];
  const doneToday = isCompletedOn(habit, today);
  const streak = getCurrentStreak(habit.completions, today);
  const best = getLongestStreak(habit.completions);
  const last7 = dateKeyRange(shiftDateKey(today, -6), today);
  const done7 = countCompletionsBetween(habit, last7[0], today);

  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start gap-3">
        <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', color.soft)}>
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold tracking-tight text-zinc-900">{habit.name}</h3>
          <p className="truncate text-[13px] text-muted">{habit.description || `${habit.targetDaysPerWeek}× per week`}</p>
        </div>
        <HabitCheckButton habit={habit} done={doneToday} onToggle={() => onToggle(habit.id, today)} />
      </div>

      <div className="mt-5 flex items-center justify-between gap-2" aria-label="Last 7 days">
        {last7.map((day) => {
          const done = isCompletedOn(habit, day);
          return (
            <button
              key={day}
              type="button"
              onClick={() => onToggle(habit.id, day)}
              aria-pressed={done}
              aria-label={`${format(fromDateKey(day), 'EEEE MMM d')}: ${done ? 'done' : 'not done'}`}
              className="flex flex-1 flex-col items-center gap-1"
            >
              <span className={cn('text-[10px] font-medium uppercase', day === today ? 'text-zinc-900' : 'text-zinc-400')}>
                {format(fromDateKey(day), 'EEEEE')}
              </span>
              <span
                className={cn(
                  'size-6 rounded-md transition',
                  done ? color.bar : 'bg-zinc-100 hover:bg-zinc-200',
                  day === today && !done && 'ring-2 ring-inset ring-zinc-300',
                )}
              />
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-muted">Weekly goal</span>
          <span className="font-medium tabular-nums text-zinc-700">
            {done7}/{habit.targetDaysPerWeek}
          </span>
        </div>
        <ProgressBar value={done7} max={habit.targetDaysPerWeek} barClassName={color.bar} label={`${habit.name} weekly progress`} />
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1 font-medium text-zinc-800" data-testid="streak">
            <Flame className={cn('size-4', streak > 0 ? 'text-orange-500' : 'text-zinc-300')} />
            {streak} day{streak === 1 ? '' : 's'}
          </span>
          <span>Best {best}</span>
        </div>
        <div className="flex">
          <IconButton label={`Edit ${habit.name}`} size="sm" onClick={() => onEdit(habit)}>
            <Pencil className="size-4" />
          </IconButton>
          <IconButton label={`Delete ${habit.name}`} size="sm" onClick={() => onDelete(habit)} className="hover:bg-rose-50 hover:text-rose-600">
            <Trash2 className="size-4" />
          </IconButton>
        </div>
      </div>
    </Card>
  );
}
