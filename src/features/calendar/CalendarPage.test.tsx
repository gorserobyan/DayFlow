import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, resetStores } from '@/test/renderApp';
import { useEventStore } from '@/store';
import { fullKey, STORAGE_KEYS } from '@/services/storage';
import { todayKey } from '@/utils/date';

describe('Calendar page', () => {
  beforeEach(() => {
    resetStores();
    useEventStore.setState({ events: [] });
  });

  it('creates an event from the form and persists it', async () => {
    const { user } = renderApp('/calendar');
    expect(screen.getByText('Nothing scheduled')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'New event' })[0]);
    const dialog = screen.getByRole('dialog', { name: 'New event' });
    await user.type(within(dialog).getByLabelText('Title'), 'Team lunch');
    await user.click(within(dialog).getByRole('radio', { name: 'Social' }));
    await user.click(within(dialog).getByRole('button', { name: 'Create event' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const [event] = useEventStore.getState().events;
    expect(event).toMatchObject({ title: 'Team lunch', category: 'social', date: todayKey(), startTime: '09:00', endTime: '10:00' });
    expect(localStorage.getItem(fullKey(STORAGE_KEYS.events))).toContain('Team lunch');
    expect(screen.getAllByText('Team lunch').length).toBeGreaterThan(0);
  });

  it('edits an existing event', async () => {
    useEventStore.getState().addEvent({ title: 'Gym', description: '', date: todayKey(), startTime: '07:00', endTime: '08:00', category: 'health' });
    const { user } = renderApp('/calendar');

    await user.click(screen.getAllByRole('button', { name: /Gym/ })[0]);
    const dialog = screen.getByRole('dialog', { name: 'Edit event' });
    const title = within(dialog).getByLabelText('Title');
    await user.clear(title);
    await user.type(title, 'Morning run');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

    expect(useEventStore.getState().events).toMatchObject([{ title: 'Morning run', category: 'health' }]);
  });

  it('rejects an end time before the start time', async () => {
    const { user } = renderApp('/calendar');
    await user.click(screen.getAllByRole('button', { name: 'New event' })[0]);
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText('Title'), 'Broken');
    const end = within(dialog).getByLabelText('End');
    await user.clear(end);
    await user.type(end, '08:00');
    await user.click(within(dialog).getByRole('button', { name: 'Create event' }));
    expect(within(dialog).getByText('End time must be after start time.')).toBeInTheDocument();
    expect(useEventStore.getState().events).toHaveLength(0);
  });

  it('switches between month and week view and navigates', async () => {
    const { user } = renderApp('/calendar');
    const heading = () => screen.getByRole('heading', { level: 2, name: /\d{4}/ });
    const monthTitle = heading().textContent;
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(heading().textContent).not.toBe(monthTitle);
    await user.click(screen.getByRole('radio', { name: 'Week' }));
    expect(screen.getByRole('button', { name: 'Next week' })).toBeInTheDocument();
  });
});
