import { Link } from 'react-router';
import { useMemo } from 'react';
import { Flame, Target } from 'lucide-react';
import { getHabitPriority } from '@/services/adaptive';
import { getCurrentStreak, getDayProgress, isCompletedOn } from '@/services/habits';
import { useAdaptiveStore, useHabitStore } from '@/store';
import { buttonClasses, Card, CardHeader, EmptyState, ProgressRing } from '@/components/common';
import { HabitCheckButton } from '@/features/habits/HabitCheckButton';
import { cn } from '@/utils/cn';

/** Today's habits, ordered by adaptive priority (habits you keep up with rise to the top). */
export function TodayHabitsCard({ today }: { today: string }) {
  const habits = useHabitStore((s) => s.habits);
  const toggle = useHabitStore((s) => s.toggleCompletion);
  const adaptive = useAdaptiveStore((s) => s.adaptive);
  const progress = getDayProgress(habits, today);
  const ordered = useMemo(
    () => [...habits].sort((a, b) => getHabitPriority(adaptive, b.id) - getHabitPriority(adaptive, a.id)),
    [habits, adaptive],
  );

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Today's habits"
        subtitle={habits.length ? `${progress.completed} of ${progress.total} completed` : 'Build your routine'}
        icon={<Target className="size-4" />}
        action={habits.length > 0 && <ProgressRing percent={progress.percent} size={44} stroke={5} label={`${progress.percent}% of today's habits completed`} />}
      />
      <ul className="flex flex-col px-3 pb-3 pt-2">
        {ordered.length ? (
          ordered.map((h) => {
            const done = isCompletedOn(h, today);
            const streak = getCurrentStreak(h.completions, today);
            return (
              <li key={h.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-zinc-50">
                <HabitCheckButton habit={h} done={done} onToggle={() => toggle(h.id)} size="sm" />
                <span className={cn('min-w-0 flex-1 truncate text-sm', done ? 'text-zinc-400 line-through' : 'text-zinc-800')}>{h.name}</span>
                {streak > 0 && <span className="inline-flex shrink-0 items-center gap-0.5 text-xs tabular-nums text-muted"><Flame className="size-3.5 text-orange-500" aria-hidden />{streak}<span className="sr-only"> day streak</span></span>}
              </li>
            );
          })
        ) : (
          <EmptyState
            compact
            icon={<Target className="size-5" />}
            title="No habits yet"
            description="Add a habit to start tracking streaks."
            action={
              <Link to="/habits" className={buttonClasses('secondary', 'sm')}>
                Add a habit
              </Link>
            }
          />
        )}
      </ul>
    </Card>
  );
}
