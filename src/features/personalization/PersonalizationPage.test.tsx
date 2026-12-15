import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, resetStores } from '@/test/renderApp';
import { useAdaptiveStore, useEventStore, useHabitStore } from '@/store';
import { DEFAULT_WEIGHTS } from '@/services/adaptive';

describe('Personalization settings', () => {
  beforeEach(resetStores);

  it('shows current weights and resets them without touching user data', async () => {
    useAdaptiveStore.getState().track(
      { type: 'news_read', articleId: 'a', category: 'technology' },
      { type: 'recommendation_accepted', key: 'k', source: 'preferredCategory' },
    );
    const eventCount = useEventStore.getState().events.length;
    const habitCount = useHabitStore.getState().habits.length;
    const { user } = renderApp('/personalization');

    const row = screen.getByTestId('weight-preferredCategoryWeight');
    expect(within(row).getByTestId('weight-value')).toHaveTextContent('1.15');

    await user.click(screen.getByRole('button', { name: 'Reset Adaptation' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Reset' }));

    expect(within(row).getByTestId('weight-value')).toHaveTextContent('1.00');
    expect(screen.getByRole('status')).toHaveTextContent('Adaptation reset to defaults');
    expect(useAdaptiveStore.getState().adaptive.weights).toEqual(DEFAULT_WEIGHTS);
    expect(useEventStore.getState().events).toHaveLength(eventCount);
    expect(useHabitStore.getState().habits).toHaveLength(habitCount);
  });
});
