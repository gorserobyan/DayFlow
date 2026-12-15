import { Brain } from 'lucide-react';
import { NEWS_CATEGORIES, type AdaptiveState, type Habit } from '@/types';
import { getHabitPriority, relativeAffinity } from '@/services/adaptive';
import { Card, CardHeader, ProgressBar } from '@/components/common';
import { NEWS_CATEGORY_STYLES } from '@/features/news/newsStyles';
import { HABIT_COLOR_STYLES } from '@/features/habits/habitStyles';

function Row({ label, value, max, barClassName }: { label: string; value: number; max: number; barClassName?: string }) {
  return (
    <li className="grid grid-cols-[minmax(0,7rem)_1fr_3rem] items-center gap-3 text-[13px]">
      <span className="truncate text-zinc-700">{label}</span>
      <ProgressBar value={value} max={max} barClassName={barClassName} label={label} />
      <span className="text-right font-mono tabular-nums text-zinc-800">×{value.toFixed(2)}</span>
    </li>
  );
}

export function LearnedPreferencesCard({ adaptive, habits }: { adaptive: AdaptiveState; habits: Habit[] }) {
  const categories = [...NEWS_CATEGORIES]
    .map((c) => ({ c, rel: relativeAffinity(adaptive, c) }))
    .sort((a, b) => b.rel - a.rel);
  const priorities = habits.map((h) => ({ h, p: getHabitPriority(adaptive, h.id) })).sort((a, b) => b.p - a.p);
  const maxRel = Math.max(2, ...categories.map((x) => x.rel));

  return (
    <Card>
      <CardHeader title="What DayFlow has learned" subtitle="Per-topic and per-habit parameters" icon={<Brain className="size-4" />} />
      <div className="grid gap-6 p-5 sm:grid-cols-2">
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">News topic affinity</h3>
          <ul className="flex flex-col gap-2">
            {categories.map(({ c, rel }) => (
              <Row key={c} label={NEWS_CATEGORY_STYLES[c].label} value={rel} max={maxRel} />
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">Relative to the average topic (×1.00 = neutral).</p>
        </section>
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Habit priority</h3>
          {priorities.length ? (
            <ul className="flex flex-col gap-2">
              {priorities.map(({ h, p }) => (
                <Row key={h.id} label={h.name} value={p} max={3} barClassName={HABIT_COLOR_STYLES[h.color].bar} />
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-muted">No habits yet.</p>
          )}
          <p className="mt-2 text-xs text-muted">Rises with completions, falls with missed days.</p>
        </section>
      </div>
    </Card>
  );
}
