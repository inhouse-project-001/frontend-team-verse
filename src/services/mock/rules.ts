import type { Department, Team, User } from '@/types/domain';
import { db } from './mockDb';

export const findUser = (id: number): User | undefined => db.users.find((u) => u.id === id);
export const findTeam = (id: number): Team | undefined =>
  db.teams.find((t) => t.id === id && !t.deletedAt);
export const isLiveUser = (u: User): boolean => !u.deletedAt;
export const isActiveUser = (u: User): boolean => !u.deletedAt && u.status === 'active';

export const activeMembership = (userId: number, teamId: number) =>
  db.memberships.find((m) => m.userId === userId && m.teamId === teamId && !m.deletedAt);

export const teamMemberUsers = (teamId: number): User[] =>
  db.memberships
    .filter((m) => m.teamId === teamId && !m.deletedAt)
    .map((m) => findUser(m.userId))
    .filter((u): u is User => !!u && isLiveUser(u));

export const pendingRequestFor = (userId: number, teamId: number) =>
  db.joinRequests.find((r) => r.userId === userId && r.teamId === teamId && r.status === 'pending');

export const canManageModules = (viewer: User | null, team: Team): boolean =>
  !!viewer && (viewer.role === 'admin' || team.leadId === viewer.id);

/** True if making `newManagerId` the manager of `userId` would create a loop. */
export const wouldCreateManagerCycle = (userId: number, newManagerId: number | null): boolean => {
  let cursor: number | null = newManagerId;
  const seen = new Set<number>();
  while (cursor !== null && !seen.has(cursor)) {
    if (cursor === userId) return true;
    seen.add(cursor);
    cursor = findUser(cursor)?.managerId ?? null;
  }
  return false;
};

export const wouldCreateParentCycle = (deptId: number, newParentId: number | null): boolean => {
  let cursor: number | null = newParentId;
  const seen = new Set<number>();
  while (cursor !== null && !seen.has(cursor)) {
    if (cursor === deptId) return true;
    seen.add(cursor);
    cursor = db.departments.find((d) => d.id === cursor)?.parentId ?? null;
  }
  return false;
};

export const departmentSubtreeIds = (rootId: number): number[] => {
  const ids = [rootId];
  const walk = (parent: Department['id']) => {
    for (const d of db.departments) {
      if (d.parentId === parent && !d.deletedAt && !ids.includes(d.id)) {
        ids.push(d.id);
        walk(d.id);
      }
    }
  };
  walk(rootId);
  return ids;
};
