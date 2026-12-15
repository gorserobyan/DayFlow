import { useEffect, useRef } from 'react';
import { Lightbulb } from 'lucide-react';
import { useRecommendations } from '@/hooks/useRecommendations';
import { useAdaptiveStore } from '@/store';
import { EmptyState } from '@/components/common';
import { RecommendationCard } from './RecommendationCard';
import { useRecommendationActions } from './useRecommendationActions';

/** Renders adaptive recommendations and records that they were seen (for "ignored" detection). */
export function RecommendationList({ limit }: { limit?: number }) {
  const recommendations = useRecommendations(limit);
  const recordImpressions = useAdaptiveStore((s) => s.recordImpressions);
  const { accept, dismiss } = useRecommendationActions();
  const latest = useRef(recommendations);
  latest.current = recommendations;
  const signature = recommendations.map((r) => r.key).join(',');

  // Record impressions only when the set of shown recommendations changes.
  useEffect(() => {
    if (latest.current.length) recordImpressions(latest.current);
  }, [signature, recordImpressions]);

  if (!recommendations.length) {
    return (
      <EmptyState
        compact
        icon={<Lightbulb className="size-5" />}
        title="You're all caught up"
        description="Complete habits and read news. Suggestions adapt as DayFlow learns your patterns."
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {recommendations.map((rec) => (
        <RecommendationCard key={rec.key} recommendation={rec} onAccept={accept} onDismiss={dismiss} />
      ))}
    </div>
  );
}
