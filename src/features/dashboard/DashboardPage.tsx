import { format } from 'date-fns';
import { Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { useNow } from '@/hooks/useNow';
import { usePreferencesStore } from '@/store';
import { greetingFor, toDateKey } from '@/utils/date';
import { Card, CardHeader } from '@/components/common';
import { RecommendationList } from '@/features/recommendations/RecommendationList';
import { LatestNewsCard } from './LatestNewsCard';
import { TodayEventsCard } from './TodayEventsCard';
import { TodayHabitsCard } from './TodayHabitsCard';
import { WeeklyStatsCard } from './WeeklyStatsCard';

export function DashboardPage() {
  const now = useNow();
  const today = toDateKey(now);
  const name = usePreferencesStore((s) => s.preferences.name);

  return (
    <>
      <header className="mb-6">
        <p className="text-sm font-medium text-indigo-600">{format(now, 'EEEE, MMMM d, yyyy')}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">
          {greetingFor(now)}
          {name ? `, ${name}` : ''} 👋
        </h1>
        <p className="mt-1 text-sm text-muted">Here's your day at a glance.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="grid gap-6 md:grid-cols-2">
            <TodayEventsCard today={today} />
            <TodayHabitsCard today={today} />
          </div>
          <WeeklyStatsCard today={today} />
        </div>
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader
              title="Recommended for you"
              subtitle="Adapts to what you do"
              icon={<Sparkles className="size-4 text-indigo-500" />}
              action={
                <Link to="/personalization" className="text-[13px] font-medium text-indigo-600 hover:text-indigo-700">
                  Tune
                </Link>
              }
            />
            <div className="p-4">
              <RecommendationList limit={3} />
            </div>
          </Card>
          <LatestNewsCard />
        </div>
      </div>
    </>
  );
}
