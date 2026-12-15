import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, resetStores } from '@/test/renderApp';
import { useAdaptiveStore, useHabitStore } from '@/store';
import { shiftDateKey, todayKey } from '@/utils/date';
import { makeHabit } from '@/test/factories';

describe('Dashboard', () => {
  beforeEach(() => {
    resetStores();
    const today = todayKey();
    const days = (...n: number[]) => n.map((d) => shiftDateKey(today, -d)).sort();
    const createdAt = new Date(Date.now() - 30 * 86_400_000).toISOString();
    useHabitStore.setState({
      habits: [
        { ...makeHabit({ id: 'read', name: 'Read 20 minutes', createdAt }), completions: days(1, 2, 3, 4, 5, 6) },
        { ...makeHabit({ id: 'gym', name: 'Exercise', targetDaysPerWeek: 5, createdAt }), completions: days(10) },
      ],
    });
  });

  it('renders greeting, today’s data and adaptive recommendations from demo data', async () => {
    renderApp('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Good (morning|afternoon|evening|night)/);
    expect(screen.getByRole('heading', { name: "Today's schedule" })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: "Today's habits" })).toBeInTheDocument();
    expect((await screen.findAllByRole('article', { name: /streak/i })).length).toBeGreaterThan(0);
    expect(screen.getByRole('article', { name: /smaller goal for “Exercise”/ })).toBeInTheDocument();
    expect(await screen.findByText(/top headlines/i)).toBeInTheDocument();
  });

  it('accepting a recommendation runs its action and records feedback', async () => {
    const { user } = renderApp('/');
    const rec = await screen.findByRole('article', { name: /smaller goal for “Exercise”/ });
    await user.click(within(rec).getByRole('button', { name: /Set \d× \/ week/ }));

    const exercise = useHabitStore.getState().habits.find((h) => h.name === 'Exercise');
    expect(exercise?.targetDaysPerWeek).toBeLessThan(5);
    expect(useAdaptiveStore.getState().history.at(-1)).toMatchObject({ type: 'recommendation_accepted', source: 'missedHabit' });
    expect(screen.queryByRole('article', { name: /smaller goal for “Exercise”/ })).not.toBeInTheDocument();
  });

  it('dismissing a recommendation hides it and lowers its source weight', async () => {
    const { user } = renderApp('/');
    const rec = await screen.findByRole('article', { name: /smaller goal for “Exercise”/ });
    const before = useAdaptiveStore.getState().adaptive.weights.missedHabitWeight;
    await user.click(within(rec).getByRole('button', { name: 'Dismiss recommendation' }));
    expect(screen.queryByRole('article', { name: /smaller goal for “Exercise”/ })).not.toBeInTheDocument();
    expect(useAdaptiveStore.getState().adaptive.weights.missedHabitWeight).toBeLessThan(before);
  });

  it('explains why a recommendation was shown', async () => {
    const { user } = renderApp('/');
    const rec = await screen.findByRole('article', { name: /smaller goal for “Exercise”/ });
    await user.click(within(rec).getByRole('button', { name: /Why this/ }));
    expect(within(rec).getByText(/Repeated misses lower a habit's priority/)).toBeInTheDocument();
    expect(within(rec).getByText('Missed-habit weight:')).toBeInTheDocument();
  });

  it('checks off a habit from the dashboard', async () => {
    const { user } = renderApp('/');
    await user.click(screen.getAllByRole('button', { name: 'Mark “Read 20 minutes” as done' })[0]);
    const read = useHabitStore.getState().habits.find((h) => h.name === 'Read 20 minutes');
    expect(read?.completions).toContain(todayKey());
  });
});
