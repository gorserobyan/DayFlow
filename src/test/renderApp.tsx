import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '@/app/router';
import { useAdaptiveStore, useEventStore, useHabitStore, useNewsStore, usePreferencesStore } from '@/store';

/** Resets every store to a first-launch state (demo data) backed by a clean localStorage. */
export function resetStores() {
  localStorage.clear();
  [useEventStore, useHabitStore, useNewsStore, usePreferencesStore, useAdaptiveStore].forEach((s) => s.getState().hydrate());
}

export function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const user = userEvent.setup();
  return { user, router, ...render(<RouterProvider router={router} />) };
}
