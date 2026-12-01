import type {
  Department,
  Designation,
  JoinRequest,
  LearningModule,
  Team,
  TeamMembership,
  User,
} from '@/types/domain';
import {
  seedDepartments,
  seedDesignations,
  seedJoinRequests,
  seedMemberships,
  seedModules,
  seedTeams,
  seedUsers,
} from './db/seed';

export interface MockDb {
  users: User[];
  departments: Department[];
  designations: Designation[];
  teams: Team[];
  memberships: TeamMembership[];
  joinRequests: JoinRequest[];
  modules: LearningModule[];
  readNotifications: Record<number, string[]>;
  loginAttempts: Record<string, number>;
}

/** JSON deep clone – used so RTK Query (which freezes cached data) never freezes the mock DB. */
export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const create = (): MockDb => ({
  users: clone(seedUsers),
  departments: clone(seedDepartments),
  designations: clone(seedDesignations),
  teams: clone(seedTeams),
  memberships: clone(seedMemberships),
  joinRequests: clone(seedJoinRequests),
  modules: clone(seedModules),
  readNotifications: {},
  loginAttempts: {},
});

/** In-memory database for mock mode. Mutations live until the page is reloaded. */
export const db: MockDb = create();

/** Restores the seed data (used by tests). */
export const resetMockDb = (): void => {
  Object.assign(db, create());
};

export const nextId = (rows: { id: number }[]): number => rows.reduce((m, r) => Math.max(m, r.id), 0) + 1;
export const nowIso = (): string => new Date().toISOString();
