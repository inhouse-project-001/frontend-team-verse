import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { hashSeed } from '@/utils/format';

export type BadgeStatus = 'pending' | 'approved' | 'rejected' | 'cancelled' | 'active' | 'archived' | 'inactive';

const BADGE: Record<BadgeStatus, { cls: string; dot: string; label: string }> = {
  pending: { cls: 'border-status-pending/50 bg-status-pending/15 text-status-pending', dot: 'bg-status-pending', label: 'Pending' },
  approved: { cls: 'border-status-approved/50 bg-status-approved/15 text-status-approved', dot: 'bg-status-approved', label: 'Approved' },
  rejected: { cls: 'border-status-rejected/50 bg-status-rejected/15 text-status-rejected', dot: 'bg-status-rejected', label: 'Rejected' },
  cancelled: { cls: 'border-status-cancelled/50 bg-status-cancelled/15 text-status-cancelled', dot: 'bg-status-cancelled', label: 'Cancelled' },
  active: { cls: 'border-accent-cyan/50 bg-accent-cyan/15 text-accent-cyan', dot: 'bg-accent-cyan', label: 'Active' },
  archived: { cls: 'border-status-archived/50 bg-status-archived/15 text-status-archived', dot: 'bg-status-archived', label: 'Archived' },
  inactive: { cls: 'border-status-archived/50 bg-status-archived/15 text-status-archived', dot: 'bg-status-archived', label: 'Inactive' },
};

export function StatusBadge({ status, label, className }: { status: BadgeStatus; label?: string; className?: string }) {
  const b = BADGE[status];
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-small font-semibold', b.cls, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', b.dot)} aria-hidden />
      {label ?? b.label}
    </span>
  );
}

export type ChipTone = 'blue' | 'purple' | 'cyan' | 'magenta' | 'green';
const TONES: Record<ChipTone, string> = {
  blue: 'border-accent-blue/40 bg-accent-blue/10 text-[#6FA0FF]',
  purple: 'border-accent-purple/40 bg-accent-purple/10 text-[#B393FF]',
  cyan: 'border-accent-cyan/40 bg-accent-cyan/10 text-accent-cyan',
  magenta: 'border-accent-magenta/40 bg-accent-magenta/10 text-[#FF6FBA]',
  green: 'border-accent-green/40 bg-accent-green/10 text-accent-green',
};
const TONE_ORDER: ChipTone[] = ['blue', 'purple', 'cyan', 'magenta', 'green'];
export const toneFor = (seed: string | number): ChipTone => TONE_ORDER[hashSeed(seed) % TONE_ORDER.length];

export function Chip({ tone, children, className }: { tone?: ChipTone; children: ReactNode; className?: string }) {
  const t = tone ?? toneFor(typeof children === 'string' ? children : 'chip');
  return (
    <span className={cn('inline-flex items-center whitespace-nowrap rounded-full border px-3 py-1 text-small font-semibold', TONES[t], className)}>
      {children}
    </span>
  );
}
