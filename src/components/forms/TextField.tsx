import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
  hideLabel?: boolean;
}

/** Works with React Hook Form's `register()` (forwards ref). */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, hint, leftIcon, rightSlot, hideLabel, className, id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const helpId = `${inputId}-help`;
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={inputId} className={cn('text-small font-semibold text-ink-secondary', hideLabel && 'sr-only')}>
        {label}
      </label>
      <div
        className={cn(
          'flex h-12 items-center gap-2.5 rounded-md border bg-surface-2 px-4 transition focus-within:border-accent-cyan focus-within:shadow-glow-cyan',
          error ? 'border-status-rejected shadow-[0_0_16px_rgba(255,84,112,0.3)]' : 'border-line',
        )}
      >
        {leftIcon && <span className="text-ink-muted [&>svg]:h-[18px] [&>svg]:w-[18px]">{leftIcon}</span>}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error || undefined}
          aria-describedby={error || hint ? helpId : undefined}
          className="min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-muted focus-visible:ring-0 focus-visible:ring-offset-0"
          {...rest}
        />
        {rightSlot}
      </div>
      {(error || hint) && (
        <p id={helpId} role={error ? 'alert' : undefined} className={cn('text-small', error ? 'text-status-rejected' : 'text-ink-muted')}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
});
