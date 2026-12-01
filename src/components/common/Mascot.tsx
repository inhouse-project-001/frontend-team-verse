import { useId } from 'react';

export type BuddyMood = 'happy' | 'celebrate' | 'oops';

/** "Buddy" – the friendly robot mascot (happy / celebrate / oops variants from the Figma file). */
export function Buddy({ mood = 'happy', size = 200, className }: { mood?: BuddyMood; size?: number; className?: string }) {
  const gid = useId();
  const orb = mood === 'happy' ? '#F0359F' : mood === 'celebrate' ? '#3DF58A' : '#FFB020';
  const celebrate = mood === 'celebrate';
  const viewBox = celebrate ? '-20 -10 240 210' : '0 0 200 200';
  const height = celebrate ? (size * 210) / 240 : size;
  return (
    <svg width={size} height={height} viewBox={viewBox} fill="none" className={className} role="img" aria-label={`TeamHub mascot (${mood})`}>
      <defs>
        <linearGradient id={gid} x1="26" y1="40" x2="174" y2="166" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3D7BFF" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      {celebrate && (
        <>
          <path d="M30 110C0 100-6 70 6 48" stroke="#22D3EE" strokeWidth="14" strokeLinecap="round" />
          <path d="M170 110c30-10 36-40 24-62" stroke="#22D3EE" strokeWidth="14" strokeLinecap="round" />
        </>
      )}
      <rect x="94" y="14" width="12" height="32" rx="6" fill="#8B5CF6" />
      <circle cx="100" cy="14" r="11" fill={orb} />
      <rect x="10" y="84" width="22" height="46" rx="11" fill="#22D3EE" />
      <rect x="168" y="84" width="22" height="46" rx="11" fill="#22D3EE" />
      <rect x="26" y="40" width="148" height="128" rx="46" fill={`url(#${gid})`} />
      <path d="M48 62c10-9 28-13 50-13" stroke="#fff" strokeOpacity=".38" strokeWidth="6" strokeLinecap="round" />
      <rect x="44" y="70" width="112" height="72" rx="32" fill="#0B0B12" />
      {mood === 'happy' && (
        <>
          <ellipse cx="78" cy="102" rx="11" ry="14" fill="#3DF58A" />
          <ellipse cx="122" cy="102" rx="11" ry="14" fill="#3DF58A" />
          <circle cx="82" cy="97" r="4" fill="#fff" />
          <circle cx="126" cy="97" r="4" fill="#fff" />
          <path d="M88 124c8 8 16 8 24 0" stroke="#3DF58A" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {celebrate && (
        <>
          <path d="M64 108q14-20 28 0" stroke="#3DF58A" strokeWidth="6" strokeLinecap="round" />
          <path d="M108 108q14-20 28 0" stroke="#3DF58A" strokeWidth="6" strokeLinecap="round" />
          <path d="M84 122h32a16 16 0 0 1-32 0z" fill="#3DF58A" />
        </>
      )}
      {mood === 'oops' && (
        <>
          <circle cx="78" cy="104" r="8" fill="#FFB020" />
          <circle cx="122" cy="104" r="8" fill="#FFB020" />
          <path d="M86 130q14-12 28 0" stroke="#FFB020" strokeWidth="5" strokeLinecap="round" />
          <path d="M158 56c6 10 10 16 4 22a8 8 0 0 1-12-2c-2-6 4-12 8-20z" fill="#22D3EE" />
        </>
      )}
      {mood !== 'oops' && (
        <>
          <ellipse cx="62" cy="124" rx="8" ry="4.5" fill="#F0359F" fillOpacity=".65" />
          <ellipse cx="138" cy="124" rx="8" ry="4.5" fill="#F0359F" fillOpacity=".65" />
        </>
      )}
      <rect x="62" y="162" width="76" height="30" rx="15" fill="#22D3EE" />
      <circle cx="100" cy="177" r="6" fill="#0B0B12" fillOpacity=".45" />
      {celebrate && (
        <>
          <rect x="-6" y="6" width="9" height="9" rx="2" fill="#F0359F" transform="rotate(20 -2 10)" />
          <rect x="196" y="0" width="9" height="9" rx="2" fill="#FFB020" transform="rotate(-20 200 4)" />
          <circle cx="20" cy="-2" r="5" fill="#3DF58A" />
          <circle cx="186" cy="28" r="5" fill="#8B5CF6" />
          <rect x="42" y="18" width="8" height="8" rx="2" fill="#22D3EE" transform="rotate(30 46 22)" />
          <rect x="150" y="14" width="8" height="8" rx="2" fill="#F0359F" transform="rotate(-30 154 18)" />
        </>
      )}
    </svg>
  );
}

/** "Team Captain" – the crowned mascot used for team leads. */
export function TeamCaptain({ size = 160, className }: { size?: number; className?: string }) {
  const g1 = useId();
  const g2 = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" fill="none" className={className} role="img" aria-label="Team lead mascot">
      <defs>
        <linearGradient id={g1} x1="40" y1="50" x2="160" y2="180" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F0359F" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id={g2} x1="100" y1="18" x2="100" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFE08A" />
          <stop offset="1" stopColor="#FFB020" />
        </linearGradient>
      </defs>
      <path d="M36 196q64-52 128 0z" fill="#3D7BFF" />
      <circle cx="100" cy="118" r="66" fill={`url(#${g1})`} />
      <path d="M62 62 72 30l16 22 12-30 12 30 16-22 10 32z" fill={`url(#${g2})`} />
      <circle cx="100" cy="24" r="4" fill="#fff" fillOpacity=".8" />
      <ellipse cx="78" cy="112" rx="12" ry="15" fill="#fff" />
      <ellipse cx="122" cy="112" rx="12" ry="15" fill="#fff" />
      <circle cx="81" cy="114" r="7" fill="#0B0B12" />
      <circle cx="125" cy="114" r="7" fill="#0B0B12" />
      <circle cx="83" cy="111" r="2.5" fill="#fff" />
      <circle cx="127" cy="111" r="2.5" fill="#fff" />
      <path d="M82 142q18 18 36 0" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="58" cy="136" rx="9" ry="5" fill="#fff" fillOpacity=".28" />
      <ellipse cx="142" cy="136" rx="9" ry="5" fill="#fff" fillOpacity=".28" />
    </svg>
  );
}
