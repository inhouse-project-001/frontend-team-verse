import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { IconTile, TONE_STYLE } from './IconTile';
import type { Tone } from './IconTile';

export function StatCard({ icon, label, value, caption, tone = 'blue' }: { icon: ReactNode; label: string; value: ReactNode; caption?: string; tone?: Tone }) {
  const s = TONE_STYLE[tone];
  return (
    <div className={cn('flex items-center gap-4 rounded-xl border bg-surface p-5 shadow-card', s.border)}>
      <IconTile icon={icon} tone={tone} />
      <div className="min-w-0">
        <p className="text-small text-ink-secondary">{label}</p>
        <p className="font-display text-h1 text-ink">{value}</p>
        {caption && <p className={cn('truncate text-small font-semibold', s.text)}>{caption}</p>}
      </div>
    </div>
  );
}
