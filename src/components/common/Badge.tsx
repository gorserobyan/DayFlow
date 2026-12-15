import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1 ring-inset',
        className ?? 'bg-zinc-50 text-zinc-600 ring-zinc-200',
      )}
    >
      {children}
    </span>
  );
}
