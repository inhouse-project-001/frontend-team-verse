import type { User } from '@/types/domain';
import { httpError } from '../errors';

export interface MockContext {
  params: Record<string, string>;
  query: Record<string, string | undefined>;
  body: unknown;
  viewer: User | null;
}
export type Handler = (ctx: MockContext) => unknown;

export const requireViewer = (ctx: MockContext): User => {
  if (!ctx.viewer) throw httpError(401, 'UNAUTHENTICATED', 'Please sign in to continue.');
  return ctx.viewer;
};
export const requireAdmin = (ctx: MockContext): User => {
  const v = requireViewer(ctx);
  if (v.role !== 'admin') throw httpError(403, 'FORBIDDEN', 'Admin access is required.');
  return v;
};
export const bodyOf = <T>(ctx: MockContext): Partial<T> => (ctx.body ?? {}) as Partial<T>;
export const intParam = (ctx: MockContext, key: string): number => Number(ctx.params[key]);
