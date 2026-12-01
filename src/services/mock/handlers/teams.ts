import type { ModuleView, TeamDetail } from '@/types/api';
import type { ModuleType } from '@/types/domain';
import { httpError } from '../errors';
import { db, nextId, nowIso } from '../mockDb';
import {
  activeMembership,
  canManageModules,
  findTeam,
  findUser,
  teamMemberUsers,
} from '../rules';
import { toModuleView, toPerson, toTeamSummary } from '../views';
import { bodyOf, intParam, requireViewer } from './types';
import type { Handler, MockContext } from './types';

const MODULE_TYPES: ModuleType[] = ['video', 'article', 'doc', 'course'];

// TODO(BACKEND): GET /teams?search=&status=&domain= → TeamSummary[]
export const listTeams: Handler = (ctx) => {
  const viewer = requireViewer(ctx);
  const q = (ctx.query.search ?? '').trim().toLowerCase();
  const status = ctx.query.status;
  const domain = ctx.query.domain;
  return db.teams
    .filter((t) => !t.deletedAt)
    .filter((t) => (status && status !== 'all' ? t.status === status : true))
    .filter((t) => (domain && domain !== 'all' ? t.domain === domain : true))
    .filter((t) => (q ? `${t.name} ${t.domain} ${t.description}`.toLowerCase().includes(q) : true))
    .map((t) => toTeamSummary(t, viewer.id))
    .sort((a, b) => a.name.localeCompare(b.name));
};

// TODO(BACKEND): GET /teams/{id} → TeamDetail (lead, members, learning modules, viewer permissions)
export const getTeam: Handler = (ctx): TeamDetail => {
  const viewer = requireViewer(ctx);
  const team = findTeam(intParam(ctx, 'id'));
  if (!team) throw httpError(404, 'TEAM_NOT_FOUND', 'This team does not exist.');
  const summary = toTeamSummary(team, viewer.id);
  const members = teamMemberUsers(team.id)
    .map((u) => ({
      ...toPerson(u),
      joinedAt: db.memberships.find((m) => m.userId === u.id && m.teamId === team.id && !m.deletedAt)?.joinedAt ?? '',
      otherTeams: db.memberships
        .filter((m) => m.userId === u.id && m.teamId !== team.id && !m.deletedAt)
        .map((m) => findTeam(m.teamId))
        .filter((t): t is NonNullable<typeof t> => !!t && t.status === 'active')
        .map((t) => t.name),
    }))
    .sort((a, b) => Number(b.id === team.leadId) - Number(a.id === team.leadId) || a.name.localeCompare(b.name));
  const modules: ModuleView[] = db.modules
    .filter((m) => m.teamId === team.id && !m.deletedAt)
    .sort((a, b) => a.position - b.position)
    .map(toModuleView);
  return {
    team: summary,
    lead: summary.lead,
    leadBio: findUser(team.leadId)?.aboutMe ?? '',
    members,
    modules,
    viewer: {
      state: summary.viewerState,
      pendingRequestId: summary.pendingRequestId,
      canManageModules: canManageModules(viewer, team),
    },
  };
};

// TODO(BACKEND): DELETE /teams/{id}/membership  (current user leaves; soft-deletes the membership)
export const leaveTeam: Handler = (ctx) => {
  const viewer = requireViewer(ctx);
  const team = findTeam(intParam(ctx, 'id'));
  if (!team) throw httpError(404, 'TEAM_NOT_FOUND', 'This team does not exist.');
  const membership = activeMembership(viewer.id, team.id);
  if (!membership) throw httpError(404, 'NOT_A_MEMBER', 'You are not a member of this team.');
  if (team.leadId === viewer.id)
    throw httpError(409, 'LEAD_CANNOT_LEAVE', 'A team lead cannot leave. Ask an admin to assign a new lead first.');
  membership.deletedAt = nowIso();
  return { ok: true };
};

/* ------------------------- learning modules ------------------------- */
const guardModules = (ctx: MockContext) => {
  const viewer = requireViewer(ctx);
  const team = findTeam(intParam(ctx, 'id'));
  if (!team) throw httpError(404, 'TEAM_NOT_FOUND', 'This team does not exist.');
  if (!canManageModules(viewer, team))
    throw httpError(403, 'FORBIDDEN', 'Only the team lead or an admin can manage modules.');
  return { viewer, team };
};

const validateModule = (b: Partial<{ title: string; description: string; type: ModuleType; url: string }>, partial: boolean) => {
  const details: Record<string, string> = {};
  if (!partial || b.title !== undefined) if (!b.title || b.title.trim().length < 3) details.title = 'Title needs at least 3 characters.';
  if (!partial || b.type !== undefined) if (!b.type || !MODULE_TYPES.includes(b.type)) details.type = 'Choose a module type.';
  if (!partial || b.url !== undefined) if (!b.url || !/^https?:\/\/\S+$/i.test(b.url)) details.url = 'Enter a valid http(s) link.';
  if (Object.keys(details).length) throw httpError(422, 'VALIDATION_ERROR', 'Please fix the highlighted fields.', details);
};

// TODO(BACKEND): POST /teams/{id}/modules  { title, description, type, url }  → ModuleView
export const addModule: Handler = (ctx) => {
  const { viewer, team } = guardModules(ctx);
  const b = bodyOf<{ title: string; description: string; type: ModuleType; url: string }>(ctx);
  validateModule(b, false);
  const live = db.modules.filter((m) => m.teamId === team.id && !m.deletedAt);
  const row = {
    id: nextId(db.modules),
    teamId: team.id,
    title: (b.title as string).trim(),
    description: (b.description ?? '').trim(),
    type: b.type as ModuleType,
    url: b.url as string,
    position: live.reduce((m, x) => Math.max(m, x.position), 0) + 1,
    createdBy: viewer.id,
    deletedAt: null,
    createdAt: nowIso(),
  };
  db.modules.push(row);
  return toModuleView(row);
};

// TODO(BACKEND): PATCH /teams/{id}/modules/{moduleId}  → ModuleView
export const updateModule: Handler = (ctx) => {
  const { team } = guardModules(ctx);
  const m = db.modules.find((x) => x.id === Number(ctx.params.moduleId) && x.teamId === team.id && !x.deletedAt);
  if (!m) throw httpError(404, 'MODULE_NOT_FOUND', 'This module does not exist.');
  const b = bodyOf<{ title: string; description: string; type: ModuleType; url: string }>(ctx);
  validateModule(b, true);
  if (b.title !== undefined) m.title = b.title.trim();
  if (b.description !== undefined) m.description = b.description.trim();
  if (b.type !== undefined) m.type = b.type;
  if (b.url !== undefined) m.url = b.url;
  return toModuleView(m);
};

// TODO(BACKEND): DELETE /teams/{id}/modules/{moduleId}  (soft delete: deleted_at / deleted_by)
export const removeModule: Handler = (ctx) => {
  const { team } = guardModules(ctx);
  const m = db.modules.find((x) => x.id === Number(ctx.params.moduleId) && x.teamId === team.id && !x.deletedAt);
  if (!m) throw httpError(404, 'MODULE_NOT_FOUND', 'This module does not exist.');
  m.deletedAt = nowIso();
  db.modules
    .filter((x) => x.teamId === team.id && !x.deletedAt)
    .sort((a, b) => a.position - b.position)
    .forEach((x, i) => {
      x.position = i + 1;
    });
  return { ok: true };
};

// TODO(BACKEND): PUT /teams/{id}/modules/order  { moduleIds: number[] }  → ModuleView[]
export const reorderModules: Handler = (ctx) => {
  const { team } = guardModules(ctx);
  const ids = bodyOf<{ moduleIds: number[] }>(ctx).moduleIds ?? [];
  const live = db.modules.filter((x) => x.teamId === team.id && !x.deletedAt);
  const same = ids.length === live.length && live.every((x) => ids.includes(x.id));
  if (!same) throw httpError(422, 'VALIDATION_ERROR', 'The order must contain every module exactly once.');
  ids.forEach((id, i) => {
    const m = live.find((x) => x.id === id);
    if (m) m.position = i + 1;
  });
  return live.sort((a, b) => a.position - b.position).map(toModuleView);
};
