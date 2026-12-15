import { ArrowDownRight, ArrowUpRight, Gauge } from 'lucide-react';
import type { AdaptiveWeights, WeightKey } from '@/types';
import { ADAPTIVE_CONFIG, DEFAULT_WEIGHTS, WEIGHT_LABELS } from '@/services/adaptive';
import { Card, CardHeader, ProgressBar } from '@/components/common';
import { cn } from '@/utils/cn';

export function WeightsCard({ weights }: { weights: AdaptiveWeights }) {
  const { min, max } = ADAPTIVE_CONFIG.weightBounds;
  return (
    <Card>
      <CardHeader title="Adaptation weights" subtitle={`Range ${min}–${max} · default ${DEFAULT_WEIGHTS.habitCompletionWeight.toFixed(2)}`} icon={<Gauge className="size-4" />} />
      <ul className="flex flex-col gap-4 p-5">
        {(Object.keys(WEIGHT_LABELS) as WeightKey[]).map((key) => {
          const value = weights[key];
          const delta = value - DEFAULT_WEIGHTS[key];
          return (
            <li key={key} data-testid={`weight-${key}`}>
              <div className="flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-900">{WEIGHT_LABELS[key].label}</p>
                  <p className="text-xs text-muted">{WEIGHT_LABELS[key].description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {Math.abs(delta) >= 0.005 && (
                    <span className={cn('inline-flex items-center text-[11px] font-medium tabular-nums', delta > 0 ? 'text-emerald-600' : 'text-rose-600')}>
                      {delta > 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                      {Math.abs(delta).toFixed(2)}
                    </span>
                  )}
                  <span className="font-mono text-sm font-semibold tabular-nums text-zinc-900" data-testid="weight-value">
                    {value.toFixed(2)}
                  </span>
                </div>
              </div>
              <code className="text-[10.5px] text-zinc-400">{key}</code>
              <ProgressBar value={value - min} max={max - min} className="mt-1" label={WEIGHT_LABELS[key].label} />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
