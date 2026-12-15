import { BarChart3 } from 'lucide-react';
import { getWeeklyCompletionRate, getWeeklyProgress } from '@/services/habits';
import { useEventStore, useHabitStore } from '@/store';
import { shiftDateKey } from '@/utils/date';
import { Card, CardHeader } from '@/components/common';
import { SimpleBarChart } from '@/components/charts/BarChartCard';

export function WeeklyStatsCard({ today }: { today: string }) {
  const habits = useHabitStore((s) => s.habits);
  const events = useEventStore((s) => s.events);
  const weekly = getWeeklyProgress(habits, today);
  const start = shiftDateKey(today, -6);
  const eventsThisWeek = events.filter((e) => e.date >= start && e.date <= today).length;
  const completions = weekly.reduce((sum, d) => sum + d.completed, 0);
  const avg = weekly.length ? Math.round(weekly.reduce((s, d) => s + d.percent, 0) / weekly.length) : 0;

  const stats = [
    { label: 'Avg. daily completion', value: `${avg}%` },
    { label: 'Weekly goal rate', value: `${getWeeklyCompletionRate(habits, today)}%` },
    { label: 'Habit check-ins', value: completions },
    { label: 'Events this week', value: eventsThisWeek },
  ];

  return (
    <Card>
      <CardHeader title="Weekly productivity" subtitle="Habit completion over the last 7 days" icon={<BarChart3 className="size-4" />} />
      <dl className="grid grid-cols-2 gap-4 px-5 pt-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label}>
            <dt className="text-xs text-muted">{s.label}</dt>
            <dd className="mt-0.5 text-xl font-semibold tabular-nums tracking-tight">{s.value}</dd>
          </div>
        ))}
      </dl>
      <div className="px-3 pb-4 pt-3">
        <SimpleBarChart
          ariaLabel="Daily habit completion, last 7 days"
          max={100}
          format={(v) => `${v}%`}
          data={weekly.map((d) => ({ label: d.label, value: d.percent, detail: `${d.completed}/${d.total} habits`, highlight: d.date === today }))}
        />
      </div>
    </Card>
  );
}
