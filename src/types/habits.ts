export const HABIT_ICONS = ['book', 'dumbbell', 'droplet', 'code', 'footprints', 'moon', 'apple', 'brain', 'pen', 'music'] as const;
export type HabitIcon = (typeof HABIT_ICONS)[number];

export const HABIT_COLORS = ['indigo', 'emerald', 'sky', 'amber', 'rose', 'violet', 'teal', 'orange'] as const;
export type HabitColor = (typeof HABIT_COLORS)[number];

export interface Habit {
  id: string;
  name: string;
  description: string;
  icon: HabitIcon;
  color: HabitColor;
  /** How many days per week the user aims to complete the habit (1–7). */
  targetDaysPerWeek: number;
  /** Sorted, unique `yyyy-MM-dd` keys of days the habit was completed. */
  completions: string[];
  createdAt: string;
}

export type HabitInput = Pick<Habit, 'name' | 'description' | 'icon' | 'color' | 'targetDaysPerWeek'>;

export interface DayProgress {
  date: string;
  label: string;
  completed: number;
  total: number;
  percent: number;
}
