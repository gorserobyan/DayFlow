import { useId, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import type { Recommendation } from '@/types';
import { Button, IconButton } from '@/components/common';
import { cn } from '@/utils/cn';
import { RECOMMENDATION_STYLES } from './recommendationStyles';

interface RecommendationCardProps {
  recommendation: Recommendation;
  onAccept: (rec: Recommendation) => void;
  onDismiss: (rec: Recommendation) => void;
}

export function RecommendationCard({ recommendation: rec, onAccept, onDismiss }: RecommendationCardProps) {
  const [showWhy, setShowWhy] = useState(false);
  const whyId = useId();
  const { icon: Icon, tone } = RECOMMENDATION_STYLES[rec.type];

  return (
    <article className="rounded-xl border border-line bg-white p-4 transition hover:border-zinc-300" aria-label={rec.title}>
      <div className="flex items-start gap-3">
        <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl', tone)}>
          <Icon className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold leading-snug text-zinc-900">{rec.title}</h3>
          <p className="mt-0.5 text-[13px] text-zinc-600">{rec.message}</p>
        </div>
        <IconButton label="Dismiss recommendation" size="sm" onClick={() => onDismiss(rec)} className="-mr-2 -mt-1">
          <X className="size-4" />
        </IconButton>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 pl-12">
        <Button size="sm" onClick={() => onAccept(rec)}>
          {rec.action.label}
        </Button>
        <button
          type="button"
          aria-expanded={showWhy}
          aria-controls={whyId}
          onClick={() => setShowWhy((v) => !v)}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-zinc-500 hover:text-zinc-800"
        >
          Why this?
          <ChevronDown className={cn('size-3.5 transition', showWhy && 'rotate-180')} />
        </button>
      </div>

      {showWhy && (
        <div id={whyId} className="ml-12 mt-3 rounded-lg bg-zinc-50 p-3 text-[12.5px] text-zinc-600">
          <p>{rec.explanation}</p>
          <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {rec.factors.map((f) => (
              <div key={f.label} className="flex gap-1">
                <dt className="text-muted">{f.label}:</dt>
                <dd className="font-medium tabular-nums text-zinc-800">{f.value}</dd>
              </div>
            ))}
            <div className="flex gap-1">
              <dt className="text-muted">Score:</dt>
              <dd className="font-medium tabular-nums text-zinc-800">{rec.score.toFixed(2)}</dd>
            </div>
          </dl>
        </div>
      )}
    </article>
  );
}
