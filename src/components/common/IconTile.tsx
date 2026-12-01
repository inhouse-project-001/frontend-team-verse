import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type Tone = 'blue' | 'purple' | 'cyan' | 'magenta' | 'green';

/** Gradient + icon colour per tone (matches the Figma stat / icon tiles). */
export const TONE_STYLE: Record<Tone, { gradient: string; dark: boolean; text: string; border: string; soft: string }> = {
  blue: { gradient: 'from-accent-blue to-accent-cyan', dark: false, text: 'text-accent-blue', border: 'border-accent-blue/35', soft: 'bg-accent-blue/10' },
  purple: { gradient: 'from-accent-purple to-accent-blue', dark: false, text: 'text-[#B393FF]', border: 'border-accent-purple/35', soft: 'bg-accent-purple/10' },
  cyan: { gradient: 'from-accent-cyan to-accent-green', dark: true, text: 'text-accent-cyan', border: 'border-accent-cyan/35', soft: 'bg-accent-cyan/10' },
  magenta: { gradient: 'from-accent-magenta to-accent-purple', dark: false, text: 'text-[#FF6FBA]', border: 'border-accent-magenta/35', soft: 'bg-accent-magenta/10' },
  green: { gradient: 'from-accent-green to-accent-cyan', dark: true, text: 'text-accent-green', border: 'border-accent-green/35', soft: 'bg-accent-green/10' },
};
const TONES: Tone[] = ['blue', 'purple', 'cyan', 'magenta', 'green'];
export const toneAt = (i: number): Tone => TONES[Math.abs(i) % TONES.length];

export function IconTile({ icon, tone = 'blue', size = 'md', className }: { icon: ReactNode; tone?: Tone; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const s = TONE_STYLE[tone];
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-gradient-to-br',
        s.gradient,
        s.dark ? 'text-ink-onAccent' : 'text-white',
        size === 'sm' && 'h-10 w-10 rounded-md [&>svg]:h-5 [&>svg]:w-5',
        size === 'md' && 'h-12 w-12 rounded-md [&>svg]:h-6 [&>svg]:w-6',
        size === 'lg' && 'h-[104px] w-[104px] rounded-xl [&>svg]:h-12 [&>svg]:w-12',
        className,
      )}
    >
      {icon}
    </span>
  );
}
