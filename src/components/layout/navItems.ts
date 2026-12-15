import { CalendarDays, LayoutDashboard, Newspaper, SlidersHorizontal, Target, type LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/habits', label: 'Habits', icon: Target },
  { to: '/news', label: 'News', icon: Newspaper },
  { to: '/personalization', label: 'Personalization', icon: SlidersHorizontal },
];
