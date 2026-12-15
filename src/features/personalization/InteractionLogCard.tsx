import { formatDistanceToNowStrict } from 'date-fns';
import { History } from 'lucide-react';
import type { Habit, InteractionRecord } from '@/types';
import { Card, CardHeader, EmptyState } from '@/components/common';
import { describeInteraction } from './describeInteraction';

export function InteractionLogCard({ history, habits, limit = 12 }: { history: InteractionRecord[]; habits: Habit[]; limit?: number }) {
  const names = new Map(habits.map((h) => [h.id, h.name]));
  const recent = history.slice(-limit).reverse();
  return (
    <Card>
      <CardHeader title="Recent interactions" subtitle={`${history.length} recorded`} icon={<History className="size-4" />} />
      <ol className="flex flex-col gap-0.5 p-3">
        {recent.length ? (
          recent.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-[13px]">
              <span className="truncate text-zinc-700">{describeInteraction(r, names)}</span>
              <time className="shrink-0 text-xs text-muted" dateTime={r.timestamp}>
                {formatDistanceToNowStrict(new Date(r.timestamp))} ago
              </time>
            </li>
          ))
        ) : (
          <EmptyState compact icon={<History className="size-5" />} title="No interactions yet" description="Complete a habit or read an article to see the engine react." />
        )}
      </ol>
    </Card>
  );
}
