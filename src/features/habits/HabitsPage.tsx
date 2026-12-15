import { useState } from 'react';
import { Award, CheckCircle2, Flame, Plus, Target, TrendingUp } from 'lucide-react';
import type { Habit, HabitInput } from '@/types';
import { useHabitStore } from '@/store';
import { useToday } from '@/hooks/useNow';
import { getCurrentStreak, getDayProgress, getWeeklyCompletionRate, getWeeklyProgress } from '@/services/habits';
import { Button, Card, CardHeader, ConfirmDialog, EmptyState, PageHeader, ProgressRing, StatTile } from '@/components/common';
import { SimpleBarChart } from '@/components/charts/BarChartCard';
import { HabitCard } from './HabitCard';
import { HabitFormModal } from './HabitFormModal';

export function HabitsPage() {
  const today = useToday();
  const { habits, addHabit, updateHabit, deleteHabit, toggleCompletion } = useHabitStore();
  const [editor, setEditor] = useState<{ open: boolean; habit: Habit | null; key: number }>({ open: false, habit: null, key: 0 });
  const [pendingDelete, setPendingDelete] = useState<Habit | null>(null);

  const todayProgress = getDayProgress(habits, today);
  const weekly = getWeeklyProgress(habits, today);
  const weeklyRate = getWeeklyCompletionRate(habits, today);
  const bestStreak = habits.reduce((max, h) => Math.max(max, getCurrentStreak(h.completions, today)), 0);
  const total = habits.reduce((sum, h) => sum + h.completions.length, 0);

  const openNew = () => setEditor((s) => ({ open: true, habit: null, key: s.key + 1 }));
  const openEdit = (habit: Habit) => setEditor((s) => ({ open: true, habit, key: s.key + 1 }));
  const close = () => setEditor((s) => ({ ...s, open: false }));
  const submit = (input: HabitInput) => {
    if (editor.habit) updateHabit(editor.habit.id, input);
    else addHabit(input);
    close();
  };

  return (
    <>
      <PageHeader
        title="Habits"
        description="Check off habits each day. Tap a day in the 7-day strip to fix past entries."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={openNew}>
            New habit
          </Button>
        }
      />

      {habits.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Target className="size-5" />}
            title="No habits yet"
            description="Start with one small habit, like reading for 10 minutes or drinking a glass of water after waking up."
            action={
              <Button icon={<Plus className="size-4" />} onClick={openNew}>
                Create your first habit
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
            <div className="grid grid-cols-2 gap-4">
              <Card className="col-span-2 flex items-center gap-4 p-4">
                <ProgressRing percent={todayProgress.percent} label={`Today: ${todayProgress.percent}% of habits done`} />
                <div>
                  <p className="text-[13px] text-muted">Today</p>
                  <p className="text-lg font-semibold tracking-tight">
                    {todayProgress.completed} of {todayProgress.total} habits done
                  </p>
                </div>
              </Card>
              <StatTile label="Weekly goal rate" value={`${weeklyRate}%`} hint="Share of weekly targets met" icon={<TrendingUp className="size-4" />} />
              <StatTile label="Best active streak" value={`${bestStreak} d`} hint={`${total} completions overall`} icon={<Flame className="size-4" />} />
            </div>
            <Card>
              <CardHeader title="Last 7 days" subtitle="Share of habits completed per day" icon={<CheckCircle2 className="size-4" />} />
              <div className="px-3 pb-4 pt-2">
                <SimpleBarChart
                  ariaLabel="Habit completion percentage, last 7 days"
                  max={100}
                  format={(v) => `${v}%`}
                  data={weekly.map((d) => ({ label: d.label, value: d.percent, detail: `${d.completed}/${d.total} habits`, highlight: d.date === today }))}
                />
              </div>
            </Card>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {habits.map((habit) => (
              <HabitCard key={habit.id} habit={habit} today={today} onToggle={toggleCompletion} onEdit={openEdit} onDelete={setPendingDelete} />
            ))}
            <button
              type="button"
              onClick={openNew}
              className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-200 text-sm font-medium text-zinc-500 transition hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-600"
            >
              <Award className="size-5" /> Add another habit
            </button>
          </div>
        </>
      )}

      <HabitFormModal key={editor.key} open={editor.open} habit={editor.habit} onClose={close} onSubmit={submit} />
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete habit?"
        message={pendingDelete && <>“{pendingDelete.name}” and its completion history will be permanently removed.</>}
        confirmLabel="Delete habit"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteHabit(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </>
  );
}
