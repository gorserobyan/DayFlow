import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, resetStores } from '@/test/renderApp';
import { useHabitStore } from '@/store';
import { makeHabit } from '@/test/factories';
import { shiftDateKey, todayKey } from '@/utils/date';

describe('Habits page', () => {
  beforeEach(() => {
    resetStores();
    const today = todayKey();
    useHabitStore.setState({
      habits: [{ ...makeHabit({ id: 'h1', name: 'Meditate' }), completions: [shiftDateKey(today, -2), shiftDateKey(today, -1)] }],
    });
  });

  it('marks a habit complete for today and extends the streak', async () => {
    const { user } = renderApp('/habits');
    const card = screen.getByRole('heading', { name: 'Meditate' }).closest('div.flex.flex-col') as HTMLElement;
    expect(within(card).getByTestId('streak')).toHaveTextContent('2 days');

    await user.click(within(card).getByRole('button', { name: 'Mark “Meditate” as done' }));

    expect(within(card).getByTestId('streak')).toHaveTextContent('3 days');
    expect(screen.getByText('1 of 1 habits done')).toBeInTheDocument();
    expect(useHabitStore.getState().habits[0].completions).toContain(todayKey());
  });

  it('creates, edits and deletes a habit', async () => {
    const { user } = renderApp('/habits');
    await user.click(screen.getByRole('button', { name: 'New habit' }));
    await user.type(screen.getByLabelText('Name'), 'Stretch');
    await user.click(screen.getByRole('radio', { name: '3' }));
    await user.click(screen.getByRole('button', { name: 'Create habit' }));

    expect(screen.getByRole('heading', { name: 'Stretch' })).toBeInTheDocument();
    expect(useHabitStore.getState().habits.find((h) => h.name === 'Stretch')?.targetDaysPerWeek).toBe(3);

    await user.click(screen.getByRole('button', { name: 'Edit Stretch' }));
    const name = screen.getByLabelText('Name');
    await user.clear(name);
    await user.type(name, 'Stretch daily');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(screen.getByRole('heading', { name: 'Stretch daily' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete Stretch daily' }));
    await user.click(screen.getByRole('button', { name: 'Delete habit' }));
    expect(screen.queryByRole('heading', { name: 'Stretch daily' })).not.toBeInTheDocument();
  });

  it('shows validation errors', async () => {
    const { user } = renderApp('/habits');
    await user.click(screen.getByRole('button', { name: 'New habit' }));
    await user.click(screen.getByRole('button', { name: 'Create habit' }));
    expect(screen.getByText('Give your habit a name.')).toBeInTheDocument();
  });
});
