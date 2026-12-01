import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface SegmentItem<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

export function SegmentedControl<T extends string>({ items, value, onChange, label }: { items: SegmentItem<T>[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex gap-1 rounded-md border border-line bg-surface-2 p-1">
      {items.map((s) => {
        const on = s.value === value;
        return (
          <button
            key={s.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(s.value)}
            className={cn(
              'inline-flex items-center gap-2 rounded-[11px] px-4 py-2.5 text-body font-semibold transition',
              on ? 'bg-grad-primary text-white' : 'text-ink-secondary hover:text-ink',
            )}
          >
            {s.icon}
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
