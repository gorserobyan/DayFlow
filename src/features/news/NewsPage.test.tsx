import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, resetStores } from '@/test/renderApp';
import { useAdaptiveStore, useNewsStore } from '@/store';

describe('News page', () => {
  beforeEach(resetStores);

  it('labels mock data, filters, searches, bookmarks and tracks reads', async () => {
    const { user } = renderApp('/news');
    expect(screen.getByText(/fictional mock articles/)).toBeInTheDocument();
    await screen.findAllByRole('heading', { level: 3 });

    await user.click(screen.getByRole('button', { name: 'Science' }));
    const titles = screen.getAllByRole('heading', { level: 3 });
    expect(titles).toHaveLength(3);

    await user.type(screen.getByRole('searchbox', { name: 'Search news' }), 'concrete');
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Save article' }));
    expect(useNewsStore.getState().bookmarks).toHaveLength(1);

    await user.click(screen.getByRole('heading', { level: 3, name: /Self-healing concrete/ }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/Dormant bacterial spores/)).toBeInTheDocument();
    expect(useNewsStore.getState().readIds).toEqual(['n-sci-2']);
    expect(useAdaptiveStore.getState().adaptive.categoryAffinity.science).toBeGreaterThan(1);
  });

  it('shows an empty state for no saved articles', async () => {
    const { user } = renderApp('/news');
    await screen.findAllByRole('heading', { level: 3 });
    await user.click(screen.getByRole('button', { name: 'Saved' }));
    expect(screen.getByText('No saved articles')).toBeInTheDocument();
  });
});
