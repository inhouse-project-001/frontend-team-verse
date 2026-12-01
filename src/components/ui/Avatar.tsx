import { useEffect, useState } from 'react';
import { cn } from '@/utils/cn';
import { hashSeed, initials } from '@/utils/format';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

const SIZE: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-[12px]',
  md: 'h-12 w-12 text-[16px]',
  lg: 'h-[72px] w-[72px] text-[26px]',
  xl: 'h-[120px] w-[120px] text-[42px]',
};
/** [gradient classes, dark-text?] – the five Figma avatar palettes. */
const PALETTES: [string, boolean][] = [
  ['from-accent-blue to-accent-cyan', false],
  ['from-accent-purple to-accent-blue', false],
  ['from-accent-cyan to-accent-green', true],
  ['from-accent-magenta to-accent-purple', false],
  ['from-accent-green to-accent-cyan', true],
];

export interface AvatarProps {
  name: string;
  src?: string | null;
  size?: AvatarSize;
  /** Stable seed so the same person always gets the same colour (defaults to the name). */
  seed?: string | number;
  className?: string;
}

/** Shows the backend image when available; falls back to coloured initials when missing or broken. */
export function Avatar({ name, src, size = 'md', seed, className }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const [gradient, dark] = PALETTES[hashSeed(seed ?? name) % PALETTES.length];
  const showImage = !!src && !failed;
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-display font-bold ring-1 ring-white/20',
        SIZE[size],
        !showImage && `bg-gradient-to-br ${gradient}`,
        !showImage && (dark ? 'text-ink-onAccent' : 'text-white'),
        className,
      )}
    >
      {showImage ? (
        <img src={src} alt="" className="h-full w-full object-cover" onError={() => setFailed(true)} loading="lazy" />
      ) : (
        initials(name)
      )}
    </span>
  );
}
