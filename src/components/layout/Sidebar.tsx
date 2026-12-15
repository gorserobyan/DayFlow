import { NavLink } from 'react-router';
import { Sparkles } from 'lucide-react';
import { getDayProgress } from '@/services/habits';
import { useToday } from '@/hooks/useNow';
import { useHabitStore } from '@/store';
import { cn } from '@/utils/cn';
import { ProgressBar } from '@/components/common';
import { Logo } from './Logo';
import { NAV_ITEMS } from './navItems';

/** Desktop/tablet navigation. Icons-only on md, full labels on lg+. */
export function Sidebar() {
  const today = useToday();
  const habits = useHabitStore((s) => s.habits);
  const progress = getDayProgress(habits, today);

  return (
    <aside className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-white/70 px-3 py-5 backdrop-blur md:flex md:w-[72px] lg:w-60">
      <div className="px-2 lg:px-3">
        <span className="lg:hidden"><Logo compact /></span>
        <span className="hidden lg:block"><Logo /></span>
      </div>
      <nav className="mt-8 flex flex-col gap-1" aria-label="Main">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            title={label}
            className={({ isActive }) =>
              cn(
                'group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors md:justify-center lg:justify-start',
                isActive ? 'bg-indigo-50 text-indigo-700' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900',
              )
            }
          >
            <Icon className="size-[18px] shrink-0" />
            <span className="hidden lg:inline">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto hidden rounded-xl border border-line bg-gradient-to-b from-white to-zinc-50 p-4 lg:block">
        <div className="flex items-center gap-2 text-[13px] font-medium text-zinc-800">
          <Sparkles className="size-4 text-indigo-500" /> Today's habits
        </div>
        <p className="mt-1 text-xs text-muted">
          {progress.total ? `${progress.completed} of ${progress.total} done` : 'No habits yet'}
        </p>
        <ProgressBar value={progress.percent} className="mt-3" label="Today's habit progress" />
      </div>
    </aside>
  );
}
