import { ChevronDown } from 'lucide-react';
import type { SelectOption } from './SelectField';

/** Compact pill-style select used in toolbars ("All departments", "All levels"…). */
export function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: SelectOption[] }) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 appearance-none rounded-md border border-line bg-surface-2 pl-4 pr-10 text-body font-semibold text-ink-secondary outline-none transition hover:border-line-strong focus:border-accent-cyan"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" aria-hidden />
    </div>
  );
}
