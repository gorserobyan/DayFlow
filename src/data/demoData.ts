/** Demo data seeded on first launch. Everything is generated relative to "today". */
import type { CalendarEvent, CalendarEventInput, Habit, HabitInput } from '@/types';
import { shiftDateKey, toDateKey } from '@/utils/date';
import { createId } from '@/utils/id';
import { addDays } from 'date-fns';

interface HabitSeed extends HabitInput {
  /** Days before today on which the habit was completed (0 = today). */
  daysAgo: number[];
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

const HABIT_SEEDS: HabitSeed[] = [
  {
    name: 'Read 20 minutes',
    description: 'Any book, no screens.',
    icon: 'book',
    color: 'indigo',
    targetDaysPerWeek: 7,
    daysAgo: [...range(1, 9), 11, 12, 14, 15, 17, 18, 19],
  },
  {
    name: 'Exercise',
    description: '30 minutes of training or a run.',
    icon: 'dumbbell',
    color: 'rose',
    targetDaysPerWeek: 5,
    daysAgo: [9, 13, 18],
  },
  {
    name: 'Drink enough water',
    description: '8 glasses throughout the day.',
    icon: 'droplet',
    color: 'sky',
    targetDaysPerWeek: 7,
    daysAgo: range(0, 20).filter((d) => d !== 5 && d !== 12),
  },
  {
    name: 'Learn programming',
    description: 'One focused lesson or side-project session.',
    icon: 'code',
    color: 'violet',
    targetDaysPerWeek: 5,
    daysAgo: [1, 2, 3, 4, 7, 8, 9, 10, 11, 14, 15, 16, 18],
  },
  {
    name: 'Walk outside',
    description: 'At least 15 minutes of fresh air.',
    icon: 'footprints',
    color: 'emerald',
    targetDaysPerWeek: 4,
    daysAgo: [0, 2, 4, 7, 9, 11, 14, 16, 20],
  },
];

export function createDemoHabits(now: Date = new Date()): Habit[] {
  const today = toDateKey(now);
  const createdAt = addDays(now, -30).toISOString();
  return HABIT_SEEDS.map(({ daysAgo, ...input }) => ({
    id: createId('habit'),
    ...input,
    completions: [...new Set(daysAgo.map((d) => shiftDateKey(today, -d)))].sort(),
    createdAt,
  }));
}

type EventSeed = Omit<CalendarEventInput, 'date'> & { dayOffset: number };

const EVENT_SEEDS: EventSeed[] = [
  { dayOffset: 0, title: 'Team stand-up', description: 'Daily sync with the product team.', startTime: '09:30', endTime: '09:45', category: 'work' },
  { dayOffset: 0, title: 'Lunch with Sam', description: 'Try the new ramen place.', startTime: '12:30', endTime: '13:30', category: 'social' },
  { dayOffset: 0, title: 'Evening workout', description: 'Leg day.', startTime: '18:00', endTime: '19:00', category: 'health' },
  { dayOffset: 1, title: 'Design review', description: 'Review onboarding flow mockups.', startTime: '10:00', endTime: '11:30', category: 'work' },
  { dayOffset: 1, title: 'TypeScript course', description: 'Module 6: generics.', startTime: '20:00', endTime: '21:00', category: 'learning' },
  { dayOffset: 2, title: 'Dentist appointment', description: '', startTime: '08:30', endTime: '09:15', category: 'health' },
  { dayOffset: 2, title: 'Sprint planning', description: 'Plan next two weeks.', startTime: '14:00', endTime: '15:30', category: 'work' },
  { dayOffset: 3, title: 'Book club', description: 'Discuss chapters 5–8.', startTime: '19:00', endTime: '20:30', category: 'social' },
  { dayOffset: 4, title: 'Grocery run', description: '', startTime: '17:30', endTime: '18:15', category: 'personal' },
  { dayOffset: 6, title: 'Hiking trip', description: 'Meet at the trailhead parking lot.', startTime: '08:00', endTime: '13:00', category: 'personal' },
  { dayOffset: -1, title: '1:1 with manager', description: 'Quarterly goals.', startTime: '11:00', endTime: '11:30', category: 'work' },
  { dayOffset: -2, title: 'Yoga class', description: '', startTime: '07:00', endTime: '08:00', category: 'health' },
  { dayOffset: 9, title: 'Conference talk prep', description: 'Rehearse slides.', startTime: '15:00', endTime: '16:30', category: 'learning' },
  { dayOffset: 12, title: "Mom's birthday dinner", description: 'Bring flowers.', startTime: '19:00', endTime: '21:00', category: 'personal' },
];

export function createDemoEvents(now: Date = new Date()): CalendarEvent[] {
  const today = toDateKey(now);
  const timestamp = now.toISOString();
  return EVENT_SEEDS.map(({ dayOffset, ...input }) => ({
    id: createId('evt'),
    ...input,
    date: shiftDateKey(today, dayOffset),
    createdAt: timestamp,
    updatedAt: timestamp,
  }));
}
