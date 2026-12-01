import { forwardRef } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
  autoFocus?: boolean;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { value, onChange, placeholder = 'Search…', label = 'Search', className, autoFocus },
  ref,
) {
  return (
    <div className={cn('flex h-12 items-center gap-2.5 rounded-md border border-line bg-surface-2 px-4 transition focus-within:border-accent-cyan focus-within:shadow-glow-cyan', className)}>
      <Search className="h-[18px] w-[18px] shrink-0 text-ink-muted" aria-hidden />
      <input
        ref={ref}
        type="search"
        aria-label={label}
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange('')} className="text-ink-muted hover:text-ink">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
});
