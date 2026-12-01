import { useId } from 'react';
import { cn } from '@/utils/cn';

export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  const gid = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={className} aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22D3EE" />
          <stop offset=".55" stopColor="#3D7BFF" />
          <stop offset="1" stopColor="#F0359F" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill={`url(#${gid})`} />
      <path d="M20 17v3m0 0-7 5m7-5 7 5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20" cy="13" r="4.5" fill="#fff" />
      <circle cx="12" cy="27" r="4" fill="#fff" fillOpacity=".92" />
      <circle cx="28" cy="27" r="4" fill="#fff" fillOpacity=".92" />
    </svg>
  );
}

export function Logo({ size = 36, className, nameClassName }: { size?: number; className?: string; nameClassName?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark size={size} />
      <span className={cn('font-display text-h2 font-bold text-ink', nameClassName)}>
        Team<span className="bg-grad-aurora bg-clip-text text-transparent">Hub</span>
      </span>
    </span>
  );
}
