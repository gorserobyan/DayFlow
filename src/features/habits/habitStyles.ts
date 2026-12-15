import { Apple, BookOpen, Brain, Code2, Droplet, Dumbbell, Footprints, Moon, Music, PenLine, type LucideIcon } from 'lucide-react';
import type { HabitColor, HabitIcon } from '@/types';

export const HABIT_ICON_COMPONENTS: Record<HabitIcon, LucideIcon> = {
  book: BookOpen,
  dumbbell: Dumbbell,
  droplet: Droplet,
  code: Code2,
  footprints: Footprints,
  moon: Moon,
  apple: Apple,
  brain: Brain,
  pen: PenLine,
  music: Music,
};

/** Static class strings per habit color. */
export const HABIT_COLOR_STYLES: Record<HabitColor, { soft: string; solid: string; bar: string; swatch: string }> = {
  indigo: { soft: 'bg-indigo-50 text-indigo-600', solid: 'bg-indigo-500 text-white', bar: 'bg-indigo-500', swatch: 'bg-indigo-500' },
  emerald: { soft: 'bg-emerald-50 text-emerald-600', solid: 'bg-emerald-500 text-white', bar: 'bg-emerald-500', swatch: 'bg-emerald-500' },
  sky: { soft: 'bg-sky-50 text-sky-600', solid: 'bg-sky-500 text-white', bar: 'bg-sky-500', swatch: 'bg-sky-500' },
  amber: { soft: 'bg-amber-50 text-amber-600', solid: 'bg-amber-500 text-white', bar: 'bg-amber-500', swatch: 'bg-amber-500' },
  rose: { soft: 'bg-rose-50 text-rose-600', solid: 'bg-rose-500 text-white', bar: 'bg-rose-500', swatch: 'bg-rose-500' },
  violet: { soft: 'bg-violet-50 text-violet-600', solid: 'bg-violet-500 text-white', bar: 'bg-violet-500', swatch: 'bg-violet-500' },
  teal: { soft: 'bg-teal-50 text-teal-600', solid: 'bg-teal-500 text-white', bar: 'bg-teal-500', swatch: 'bg-teal-500' },
  orange: { soft: 'bg-orange-50 text-orange-600', solid: 'bg-orange-500 text-white', bar: 'bg-orange-500', swatch: 'bg-orange-500' },
};
