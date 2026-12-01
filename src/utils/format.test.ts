import { describe, expect, it } from 'vitest';
import { firstName, formatDate, initials, plural, splitSkills, timeAgo } from './format';

describe('format utils', () => {
  it('builds initials from first and last name', () => {
    expect(initials('Meera Iyer')).toBe('MI');
    expect(initials('  priya   nair ')).toBe('PN');
    expect(initials('Neil D’Souza')).toBe('ND');
    expect(initials('Madonna')).toBe('M');
    expect(initials('')).toBe('?');
  });
  it('splits comma separated skills and drops empties', () => {
    expect(splitSkills(' React,  Go ,, TypeScript ')).toEqual(['React', 'Go', 'TypeScript']);
    expect(splitSkills('')).toEqual([]);
  });
  it('pluralises', () => {
    expect(plural(1, 'member')).toBe('1 member');
    expect(plural(3, 'member')).toBe('3 members');
    expect(plural(2, 'person', 'people')).toBe('2 people');
  });
  it('formats relative time', () => {
    const now = new Date('2026-01-10T12:00:00Z').getTime();
    expect(timeAgo('2026-01-10T11:59:40Z', now)).toBe('just now');
    expect(timeAgo('2026-01-10T11:30:00Z', now)).toBe('30m ago');
    expect(timeAgo('2026-01-10T07:00:00Z', now)).toBe('5h ago');
    expect(timeAgo('2026-01-07T12:00:00Z', now)).toBe('3d ago');
  });
  it('handles missing dates and first names', () => {
    expect(formatDate(null)).toBe('—');
    expect(firstName('Aarav Mehta')).toBe('Aarav');
  });
});
