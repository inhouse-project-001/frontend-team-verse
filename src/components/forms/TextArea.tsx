import { forwardRef, useId } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
  /** When set, a live "n / max" counter is shown. */
  counter?: { value: number; max: number };
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, error, hint, counter, className, id, rows = 4, ...rest },
  ref,
) {
  const autoId = useId();
  const areaId = id ?? autoId;
  const helpId = `${areaId}-help`;
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={areaId} className="text-small font-semibold text-ink-secondary">
        {label}
      </label>
      <textarea
        ref={ref}
        id={areaId}
        rows={rows}
        aria-invalid={!!error || undefined}
        aria-describedby={error || hint ? helpId : undefined}
        className={cn(
          'w-full resize-y rounded-md border bg-surface-2 px-4 py-3 text-body text-ink outline-none transition placeholder:text-ink-muted focus:border-accent-cyan focus:shadow-glow-cyan',
          error ? 'border-status-rejected shadow-[0_0_16px_rgba(255,84,112,0.3)]' : 'border-line',
        )}
        {...rest}
      />
      <div className="flex items-start justify-between gap-3">
        {error || hint ? (
          <p id={helpId} role={error ? 'alert' : undefined} className={cn('text-small', error ? 'text-status-rejected' : 'text-ink-muted')}>
            {error ?? hint}
          </p>
        ) : (
          <span />
        )}
        {counter && (
          <p className={cn('shrink-0 text-small', counter.value > counter.max ? 'text-status-rejected' : 'text-ink-muted')} aria-live="polite">
            {counter.value} / {counter.max}
          </p>
        )}
      </div>
    </div>
  );
});
