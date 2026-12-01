export const initials = (name: string): string => {
  const parts = name
    .replace(/[^\p{L}\s]/gu, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? '') : '';
  return (first + last).toUpperCase();
};

export const splitSkills = (text: string): string[] =>
  text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const formatDate = (
  iso: string | null | undefined,
  opts?: Intl.DateTimeFormatOptions,
): string =>
  iso
    ? new Date(iso).toLocaleDateString(
        'en-GB',
        opts ?? { day: '2-digit', month: 'short', year: 'numeric' },
      )
    : '—';

export const formatMonthYear = (iso: string | null | undefined): string =>
  formatDate(iso, { month: 'short', year: 'numeric' });

export const timeAgo = (iso: string, now: number = Date.now()): string => {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return formatDate(iso);
};

export const plural = (n: number, singular: string, pluralForm = `${singular}s`): string =>
  `${n} ${n === 1 ? singular : pluralForm}`;

export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? name;

/** Deterministic hash used to pick avatar / tile palettes. */
export const hashSeed = (seed: string | number): number => {
  const s = String(seed);
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};
