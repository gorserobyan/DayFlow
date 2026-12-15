import { useCallback, useState } from 'react';

/** Open/close state for modals, keeping the item being edited. */
export function useEditor<T>() {
  const [state, setState] = useState<{ open: boolean; item: T | null }>({ open: false, item: null });
  const openNew = useCallback(() => setState({ open: true, item: null }), []);
  const openEdit = useCallback((item: T) => setState({ open: true, item }), []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);
  return { ...state, openNew, openEdit, close };
}
