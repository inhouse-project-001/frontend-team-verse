export type ClassValue = string | false | null | undefined;
/** Tiny className joiner (no dependency needed). */
export const cn = (...values: ClassValue[]): string => values.filter(Boolean).join(' ');
