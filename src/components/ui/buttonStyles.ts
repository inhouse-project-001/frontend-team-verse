import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'sm';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-grad-primary text-white shadow-glow-blue hover:bg-grad-primary-hover hover:shadow-glow-purple',
  secondary:
    'border border-line-strong bg-surface-2 text-ink hover:border-accent-cyan hover:bg-surface-3 hover:shadow-glow-cyan',
  ghost: 'text-ink-secondary hover:bg-surface-2 hover:text-ink',
  danger:
    'border border-status-rejected/55 bg-status-rejected/15 text-status-rejected hover:bg-status-rejected/30',
};
const sizes: Record<ButtonSize, string> = {
  md: 'px-5 py-3 text-body',
  sm: 'px-3.5 py-2 text-small',
};

export const buttonClasses = (variant: ButtonVariant, size: ButtonSize, fullWidth?: boolean, extra?: string) =>
  cn(
    'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition',
    'disabled:cursor-not-allowed disabled:border-transparent disabled:bg-surface-3 disabled:bg-none disabled:text-ink-muted disabled:shadow-none',
    variants[variant],
    sizes[size],
    fullWidth && 'w-full',
    extra,
  );
