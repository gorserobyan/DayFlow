import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { cloneElement, createElement, isValidElement, type ReactNode } from 'react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

// jsdom lacks layout APIs used by the app and Recharts.
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;

// Give charts a fixed size instead of measuring a 0×0 jsdom container.
vi.mock('recharts', async (importOriginal) => {
  const mod = await importOriginal<typeof import('recharts')>();
  return {
    ...mod,
    ResponsiveContainer: ({ children }: { children: ReactNode }) =>
      createElement('div', null, isValidElement(children) ? cloneElement(children, { width: 600, height: 200 } as object) : children),
  };
});
