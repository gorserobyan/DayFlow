import { Activity } from 'lucide-react';
import type { BehaviorStats } from '@/types';
import { Card, CardHeader } from '@/components/common';
import { SimpleBarChart } from '@/components/charts/BarChartCard';
import { NEWS_CATEGORY_STYLES } from '@/features/news/newsStyles';

export function BehaviorStatsCard({ stats }: { stats: BehaviorStats }) {
  const items = [
    { label: 'Habit check-ins (7 d)', value: stats.completionsLast7 },
    { label: 'Weekly goal rate', value: `${stats.completionRateLast7}%` },
    { label: 'Missed days detected', value: stats.missesRecorded },
    { label: 'Most productive day', value: stats.mostProductiveDay ?? '—' },
    { label: 'Top news topic', value: stats.topCategory ? NEWS_CATEGORY_STYLES[stats.topCategory].label : '—' },
    { label: 'Suggestions accepted', value: stats.recommendationsAccepted },
    { label: 'Dismissed / ignored', value: `${stats.recommendationsDismissed} / ${stats.recommendationsIgnored}` },
    { label: 'Acceptance rate', value: stats.acceptanceRate === null ? '—' : `${stats.acceptanceRate}%` },
  ];
  const peak = Math.max(...stats.completionsByWeekday.map((d) => d.completions));
  return (
    <Card>
      <CardHeader title="Behavioural statistics" subtitle="The signals the engine learns from" icon={<Activity className="size-4" />} />
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 p-5 sm:grid-cols-4">
        {items.map((i) => (
          <div key={i.label}>
            <dt className="text-xs text-muted">{i.label}</dt>
            <dd className="mt-0.5 text-lg font-semibold tabular-nums tracking-tight">{i.value}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t border-line px-3 pb-4 pt-3">
        <p className="px-2 pb-1 text-[13px] font-medium text-zinc-800">Completions by weekday · last 4 weeks</p>
        <SimpleBarChart
          ariaLabel="Habit completions by weekday, last 4 weeks"
          height={160}
          data={stats.completionsByWeekday.map((d) => ({ label: d.day, value: d.completions, highlight: peak > 0 && d.completions === peak }))}
        />
      </div>
    </Card>
  );
}
