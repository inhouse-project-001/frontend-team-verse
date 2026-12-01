import { cn } from '@/utils/cn';

export interface BarItem {
  key: string | number;
  label: string;
  value: number;
  /** Tailwind gradient/solid classes for the bar, e.g. "bg-grad-primary". */
  barClass?: string;
  valueLabel?: string;
}

/** Horizontal bar chart generated from data (used for team sizes, request statuses…). */
export function BarList({ items, max, labelWidth = 'w-40' }: { items: BarItem[]; max?: number; labelWidth?: string }) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-3.5">
      {items.map((i) => (
        <li key={i.key} className="flex items-center gap-4">
          <span className={cn('shrink-0 truncate text-small font-semibold text-ink-secondary', labelWidth)}>{i.label}</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface-3" role="img" aria-label={`${i.label}: ${i.value}`}>
            <div className={cn('h-full rounded-full', i.barClass ?? 'bg-grad-primary')} style={{ width: `${Math.max(2, (i.value / top) * 100)}%` }} />
          </div>
          <span className="w-24 shrink-0 text-right text-small font-semibold text-ink">{i.valueLabel ?? i.value}</span>
        </li>
      ))}
    </ul>
  );
}

export const BAR_GRADIENTS = [
  'bg-gradient-to-r from-accent-blue to-accent-cyan',
  'bg-gradient-to-r from-accent-purple to-accent-magenta',
  'bg-gradient-to-r from-accent-cyan to-accent-green',
  'bg-gradient-to-r from-accent-magenta to-accent-purple',
  'bg-gradient-to-r from-accent-green to-accent-cyan',
];
