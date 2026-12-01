import { useEffect } from 'react';
import type { RefObject } from 'react';

/** Calls `onOutside` on a pointer press outside `ref` or when Escape is pressed. */
export const useDismiss = (ref: RefObject<HTMLElement>, active: boolean, onOutside: () => void) => {
  useEffect(() => {
    if (!active) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOutside();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, active, onOutside]);
};
