import { Check } from 'lucide-react';
import type { Habit } from '@/types';
import { cn } from '@/utils/cn';
import { HABIT_COLOR_STYLES } from './habitStyles';

/** Round check toggle for marking a habit done today. */
export function HabitCheckButton({ habit, done, onToggle, size = 'md' }: { habit: Habit; done: boolean; onToggle: () => void; size?: 'sm' | 'md' }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={done}
      aria-label={done ? `Mark “${habit.name}” as not done` : `Mark “${habit.name}” as done`}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border-2 transition-all',
        size === 'sm' ? 'size-7' : 'size-9',
        done ? cn(HABIT_COLOR_STYLES[habit.color].solid, 'border-transparent scale-100') : 'border-zinc-200 text-transparent hover:border-zinc-400 hover:text-zinc-300',
      )}
    >
      <Check className={size === 'sm' ? 'size-3.5' : 'size-4'} strokeWidth={3} />
    </button>
  );
}
