import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

/** Pill toggle button (e.g. "Active only"). */
export function FilterToggle({ pressed, onToggle, children, icon }: { pressed: boolean; onToggle: () => void; children: ReactNode; icon?: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(
        'inline-flex h-12 items-center gap-2 rounded-md border px-4 text-body font-semibold transition',
        pressed ? 'border-accent-cyan/55 bg-accent-cyan/10 text-accent-cyan' : 'border-line bg-surface-2 text-ink-secondary hover:border-line-strong',
      )}
    >
      {icon}
      {children}
    </button>
  );
}
