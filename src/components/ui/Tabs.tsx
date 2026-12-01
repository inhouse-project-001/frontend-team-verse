import { cn } from '@/utils/cn';

export interface TabItem<T extends string> {
  value: T;
  label: string;
}

export function Tabs<T extends string>({ items, value, onChange, label }: { items: TabItem<T>[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap items-center gap-2">
      {items.map((t) => {
        const on = t.value === value;
        return (
          <button
            key={t.value}
            role="tab"
            type="button"
            aria-selected={on}
            onClick={() => onChange(t.value)}
            className={cn(
              'rounded-md border px-4 py-2.5 text-body font-semibold transition',
              on ? 'border-accent-cyan/50 bg-accent-cyan/10 text-accent-cyan' : 'border-transparent text-ink-secondary hover:bg-surface-2 hover:text-ink',
            )}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
