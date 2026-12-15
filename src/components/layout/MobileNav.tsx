import { NavLink } from 'react-router';
import { cn } from '@/utils/cn';
import { Logo } from './Logo';
import { NAV_ITEMS } from './navItems';

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center border-b border-line bg-white/80 px-4 backdrop-blur md:hidden">
      <Logo />
    </header>
  );
}

/** Bottom tab bar for phones. */
export function MobileTabBar() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            cn('flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium', isActive ? 'text-indigo-600' : 'text-zinc-500')
          }
        >
          <Icon className="size-5" />
          <span className="max-w-full truncate px-1">{label === 'Personalization' ? 'Adapt' : label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
