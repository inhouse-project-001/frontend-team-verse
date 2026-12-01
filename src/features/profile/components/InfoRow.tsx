import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export function InfoRow({ icon, label, value, tone = 'text-accent-cyan bg-accent-cyan/10' }: { icon: ReactNode; label: string; value: ReactNode; tone?: string }) {
  return (
    <div className="flex items-center gap-3.5">
      <span className={cn('flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-md [&>svg]:h-[18px] [&>svg]:w-[18px]', tone)} aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-small text-ink-muted">{label}</p>
        <p className="break-words text-body font-semibold text-ink">{value}</p>
      </div>
    </div>
  );
}
