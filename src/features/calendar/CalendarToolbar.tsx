import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { CalendarView } from '@/types';
import { Button, IconButton, SegmentedControl } from '@/components/common';

interface CalendarToolbarProps {
  title: string;
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onCreate: () => void;
}

export function CalendarToolbar({ title, view, onViewChange, onPrev, onNext, onToday, onCreate }: CalendarToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
      <div className="flex items-center gap-1">
        <IconButton label={`Previous ${view}`} size="sm" onClick={onPrev}>
          <ChevronLeft className="size-4" />
        </IconButton>
        <IconButton label={`Next ${view}`} size="sm" onClick={onNext}>
          <ChevronRight className="size-4" />
        </IconButton>
        <h2 className="ml-2 text-base font-semibold tracking-tight" aria-live="polite">
          {title}
        </h2>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" onClick={onToday}>
          Today
        </Button>
        <SegmentedControl
          label="Calendar view"
          value={view}
          onChange={onViewChange}
          options={[
            { value: 'month', label: 'Month' },
            { value: 'week', label: 'Week' },
          ]}
        />
        <Button size="sm" icon={<Plus className="size-4" />} onClick={onCreate}>
          <span className="sr-only sm:not-sr-only">New event</span>
        </Button>
      </div>
    </div>
  );
}
