import type { InteractionRecord } from '@/types';

/** Human-readable line for the interaction log. */
export function describeInteraction(record: InteractionRecord, habitNames: Map<string, string>): string {
  const habit = (id: string) => `“${habitNames.get(id) ?? 'Deleted habit'}”`;
  const rec = (key: string) => key.split(':')[0].replace(/-/g, ' ');
  switch (record.type) {
    case 'habit_completed':
      return `Completed ${habit(record.habitId)}`;
    case 'habit_uncompleted':
      return `Unchecked ${habit(record.habitId)}`;
    case 'habit_missed':
      return `Missed ${habit(record.habitId)} on ${record.date}`;
    case 'news_read':
      return `Read a ${record.category} article`;
    case 'news_bookmarked':
      return `Saved a ${record.category} article`;
    case 'recommendation_accepted':
      return `Accepted a ${rec(record.key)} suggestion`;
    case 'recommendation_dismissed':
      return `Dismissed a ${rec(record.key)} suggestion`;
    case 'recommendation_ignored':
      return `Ignored a ${rec(record.key)} suggestion (shown 3 days)`;
    case 'adaptation_reset':
      return 'Reset adaptation to defaults';
  }
}
