import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { computeBehaviorStats } from '@/services/adaptive';
import { useAdaptiveStore, useHabitStore } from '@/store';
import { useToday } from '@/hooks/useNow';
import { Button, ConfirmDialog, PageHeader } from '@/components/common';
import { BehaviorStatsCard } from './BehaviorStatsCard';
import { InteractionLogCard } from './InteractionLogCard';
import { LearnedPreferencesCard } from './LearnedPreferencesCard';
import { PreferencesCard } from './PreferencesCard';
import { WeightsCard } from './WeightsCard';

export function PersonalizationPage() {
  const today = useToday();
  const adaptive = useAdaptiveStore((s) => s.adaptive);
  const history = useAdaptiveStore((s) => s.history);
  const resetAdaptation = useAdaptiveStore((s) => s.resetAdaptation);
  const habits = useHabitStore((s) => s.habits);
  const stats = useMemo(() => computeBehaviorStats(habits, history, today), [habits, history, today]);
  const [confirming, setConfirming] = useState(false);
  const [justReset, setJustReset] = useState(false);

  return (
    <>
      <PageHeader
        title="Personalization Settings"
        description="See how DayFlow adapts to you. Every number here is updated by what you do and is stored locally."
        actions={
          <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => setConfirming(true)}>
            Reset Adaptation
          </Button>
        }
      />
      {justReset && (
        <div role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[13px] text-emerald-900">
          <CheckCircle2 className="size-4" /> Adaptation reset to defaults. Your events, habits and saved news were kept.
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <WeightsCard weights={adaptive.weights} />
        <div className="flex flex-col gap-6">
          <LearnedPreferencesCard adaptive={adaptive} habits={habits} />
          <PreferencesCard />
        </div>
        <BehaviorStatsCard stats={stats} />
        <InteractionLogCard history={history} habits={habits} />
      </div>
      <ConfirmDialog
        open={confirming}
        title="Reset adaptation?"
        tone="primary"
        confirmLabel="Reset"
        message="All adaptation weights, topic affinities, habit priorities and recommendation feedback go back to their defaults. Calendar events, habits, completion history and bookmarks are not affected."
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          resetAdaptation();
          setConfirming(false);
          setJustReset(true);
        }}
      />
    </>
  );
}
