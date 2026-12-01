import type { AdminDashboardData, DashboardData } from '@/types/api';
import type { JoinRequestStatus } from '@/types/domain';
import { db } from '../mockDb';
import { findTeam, findUser, isActiveUser, teamMemberUsers } from '../rules';
import { completenessOf, toPerson, toRequestView, toTeamSummary } from '../views';
import { requireAdmin, requireViewer } from './types';
import type { Handler } from './types';

const DAY = 86_400_000;

// TODO(BACKEND): GET /dashboard → DashboardData (everything the member home page shows)
export const memberDashboard: Handler = (ctx): DashboardData => {
  const viewer = requireViewer(ctx);
  const myMemberships = db.memberships.filter((m) => m.userId === viewer.id && !m.deletedAt);
  const myTeams = myMemberships
    .map((m) => ({ m, t: findTeam(m.teamId) }))
    .filter((x): x is { m: (typeof myMemberships)[number]; t: NonNullable<ReturnType<typeof findTeam>> } => !!x.t && x.t.status === 'active')
    .map(({ m, t }) => ({ ...toTeamSummary(t, viewer.id), joinedAt: m.joinedAt, isLead: t.leadId === viewer.id }));
  const myTeamIds = myTeams.map((t) => t.id);
  const newModules = db.modules.filter(
    (m) => myTeamIds.includes(m.teamId) && !m.deletedAt && Date.now() - new Date(m.createdAt).getTime() < 7 * DAY,
  ).length;
  const requests = db.joinRequests
    .filter((r) => r.userId === viewer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(toRequestView);
  const chain: ReturnType<typeof toPerson>[] = [];
  const seen = new Set<number>();
  let cursor: typeof viewer | undefined = viewer;
  while (cursor && !seen.has(cursor.id)) {
    seen.add(cursor.id);
    chain.unshift(toPerson(cursor));
    cursor = cursor.managerId ? findUser(cursor.managerId) : undefined;
  }
  const c = completenessOf(viewer);
  return {
    stats: {
      myTeams: myTeams.length,
      newModules,
      pendingRequests: requests.filter((r) => r.status === 'pending').length,
      completeness: c.percent,
    },
    teamSizes: db.teams
      .filter((t) => !t.deletedAt && t.status === 'active')
      .map((t) => ({ teamId: t.id, name: t.name, members: teamMemberUsers(t.id).length }))
      .sort((a, b) => b.members - a.members)
      .slice(0, 5),
    profileStrength: { percent: c.percent, checklist: c.checklist, skills: toPerson(viewer).skills.slice(0, 6) },
    myTeams,
    reportingLine: chain,
    myRequests: requests,
  };
};

// TODO(BACKEND): GET /admin/dashboard → AdminDashboardData
export const adminDashboard: Handler = (ctx): AdminDashboardData => {
  requireAdmin(ctx);
  const pending = db.joinRequests
    .filter((r) => r.status === 'pending')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const requestsByStatus: Record<JoinRequestStatus, number> = { pending: 0, approved: 0, rejected: 0, cancelled: 0 };
  db.joinRequests.forEach((r) => {
    requestsByStatus[r.status] += 1;
  });
  const liveTeams = db.teams.filter((t) => !t.deletedAt);
  const liveModules = db.modules.filter((m) => !m.deletedAt);
  return {
    stats: {
      pendingRequests: pending.length,
      activeTeams: liveTeams.filter((t) => t.status === 'active').length,
      archivedTeams: liveTeams.filter((t) => t.status === 'archived').length,
      activeUsers: db.users.filter(isActiveUser).length,
      inactiveUsers: db.users.filter((u) => !u.deletedAt && u.status === 'inactive').length,
      learningModules: liveModules.length,
      modulesAddedThisMonth: liveModules.filter((m) => Date.now() - new Date(m.createdAt).getTime() < 30 * DAY).length,
      oldestPendingAt: pending.length ? pending[pending.length - 1].createdAt : null,
    },
    pendingRequests: pending.map(toRequestView),
    requestsByStatus,
  };
};
