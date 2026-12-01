import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name when the content has no visible heading with `id={titleId}`. */
  label?: string;
  children: ReactNode;
  className?: string;
  hideClose?: boolean;
}

/** Accessible dialog with dimmed + blurred backdrop, Escape / backdrop dismissal and focus restore. */
export function Modal({ open, onClose, label, children, className, hideClose }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  const labelId = useId();

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto p-0 sm:items-center sm:p-6" data-testid="modal-root">
      <div className="fixed inset-0 animate-fade-in bg-[#050509]/75 backdrop-blur-[10px]" onMouseDown={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        aria-labelledby={label ? undefined : labelId}
        tabIndex={-1}
        className={cn(
          'relative my-auto w-full max-w-[560px] animate-pop-in rounded-t-xl border border-accent-purple/40 bg-surface p-6 shadow-glow-purple sm:rounded-xl sm:p-8',
          className,
        )}
      >
        {!hideClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface-2 text-ink-secondary transition hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}
