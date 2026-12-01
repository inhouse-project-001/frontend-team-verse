import type { MasterDepartmentRow, MasterDesignationRow, MasterUserRow } from '@/types/api';
import type { DepartmentType, Role } from '@/types/domain';
import { httpError } from '../errors';
import { db, nextId, nowIso } from '../mockDb';
import { findTeam, findUser, isActiveUser, wouldCreateManagerCycle, wouldCreateParentCycle } from '../rules';
import { toPerson, toTeamSummary } from '../views';
import { bodyOf, intParam, requireAdmin } from './types';
import type { Handler } from './types';

const fail = (details: Record<string, string>) =>
  httpError(422, 'VALIDATION_ERROR', 'Please fix the highlighted fields.', details);

/* ------------------------------ teams ------------------------------ */
// TODO(BACKEND): POST /admin/teams  { name, description, domain, leadId }  → TeamSummary (lead is added as a member)
export const createTeam: Handler = (ctx) => {
  const admin = requireAdmin(ctx);
  const b = bodyOf<{ name: string; description: string; domain: string; leadId: number }>(ctx);
  const details: Record<string, string> = {};
  if (!b.name || b.name.trim().length < 3) details.name = 'Name needs at least 3 characters.';
  if (!b.domain || !b.domain.trim()) details.domain = 'Domain is required.';
  const lead = b.leadId ? findUser(Number(b.leadId)) : undefined;
  if (!lead || !isActiveUser(lead)) details.leadId = 'Choose an active user as lead.';
  if (Object.keys(details).length) throw fail(details);
  if (db.teams.some((t) => !t.deletedAt && t.name.toLowerCase() === (b.name as string).trim().toLowerCase()))
    throw httpError(409, 'NAME_TAKEN', 'A team with this name already exists.', { name: 'This name is taken.' });
  const team = {
    id: nextId(db.teams),
    name: (b.name as string).trim(),
    description: (b.description ?? '').trim(),
    domain: (b.domain as string).trim(),
    leadId: (lead as NonNullable<typeof lead>).id,
    status: 'active' as const,
    deletedAt: null,
    createdAt: nowIso(),
  };
  db.teams.push(team);
  db.memberships.push({ id: nextId(db.memberships), userId: team.leadId, teamId: team.id, joinedAt: nowIso(), deletedAt: null });
  return toTeamSummary(team, admin.id);
};

// TODO(BACKEND): PATCH /admin/teams/{id}/lead  { leadId }  → TeamSummary (old lead loses module edit rights)
export const changeLead: Handler = (ctx) => {
  const admin = requireAdmin(ctx);
  const team = findTeam(intParam(ctx, 'id'));
  if (!team) throw httpError(404, 'TEAM_NOT_FOUND', 'This team does not exist.');
  const lead = findUser(Number(bodyOf<{ leadId: number }>(ctx).leadId));
  if (!lead || !isActiveUser(lead)) throw fail({ leadId: 'Choose an active user as the new lead.' });
  team.leadId = lead.id;
  if (!db.memberships.some((m) => m.userId === lead.id && m.teamId === team.id && !m.deletedAt)) {
    db.memberships.push({ id: nextId(db.memberships), userId: lead.id, teamId: team.id, joinedAt: nowIso(), deletedAt: null });
  }
  return toTeamSummary(team, admin.id);
};

/* ----------------------------- delete user ----------------------------- */
// TODO(BACKEND): DELETE /admin/users/{id}  (soft delete – guards in the order of the flow chart)
export const deleteUser: Handler = (ctx) => {
  const admin = requireAdmin(ctx);
  const user = findUser(intParam(ctx, 'id'));
  if (!user || user.deletedAt) throw httpError(404, 'USER_NOT_FOUND', 'This user does not exist.');
  if (user.id === admin.id) throw httpError(409, 'CANNOT_DELETE_SELF', 'You cannot delete your own account.');
  const ledTeam = db.teams.find((t) => !t.deletedAt && t.status === 'active' && t.leadId === user.id);
  if (ledTeam) throw httpError(409, 'USER_LEADS_TEAM', `${user.name} leads “${ledTeam.name}”. Assign a new lead first.`);
  const headed = db.departments.find((d) => !d.deletedAt && d.headId === user.id);
  if (headed) throw httpError(409, 'USER_HEADS_DEPARTMENT', `${user.name} heads “${headed.name}”. Assign a new department head first.`);
  const reports = db.users.filter((u) => !u.deletedAt && u.status === 'active' && u.managerId === user.id);
  if (reports.length)
    throw httpError(409, 'USER_HAS_REPORTS', `${user.name} has ${reports.length} active direct report(s). Reassign them to another manager first.`);
  const now = nowIso();
  db.memberships.filter((m) => m.userId === user.id && !m.deletedAt).forEach((m) => { m.deletedAt = now; });
  db.joinRequests.filter((r) => r.userId === user.id && r.status === 'pending').forEach((r) => { r.status = 'cancelled'; });
  user.deletedAt = now;
  return { ok: true };
};

/* ---------------------------- master data ---------------------------- */
// TODO(BACKEND): GET /admin/master/users → MasterUserRow[]
export const listMasterUsers: Handler = (ctx): MasterUserRow[] => {
  requireAdmin(ctx);
  return db.users
    .filter((u) => !u.deletedAt)
    .map((u) => ({ ...toPerson(u), managerName: u.managerId ? (findUser(u.managerId)?.name ?? null) : null }))
    .sort((a, b) => a.name.localeCompare(b.name));
};
// TODO(BACKEND): GET /admin/master/departments → MasterDepartmentRow[]
export const listMasterDepartments: Handler = (ctx): MasterDepartmentRow[] => {
  requireAdmin(ctx);
  return db.departments
    .filter((d) => !d.deletedAt)
    .map((d) => ({
      id: d.id,
      code: d.code,
      name: d.name,
      type: d.type,
      parentId: d.parentId,
      parentName: db.departments.find((x) => x.id === d.parentId)?.name ?? null,
      headName: d.headId ? (findUser(d.headId)?.name ?? null) : null,
      status: d.status,
    }));
};
// TODO(BACKEND): GET /admin/master/designations → MasterDesignationRow[]
export const listMasterDesignations: Handler = (ctx): MasterDesignationRow[] => {
  requireAdmin(ctx);
  return db.designations.filter((d) => !d.deletedAt).map(({ id, title, jobFamily, level, description }) => ({ id, title, jobFamily, level, description }));
};

// TODO(BACKEND): POST /admin/master/users  { employeeId, name, email, managerId, departmentId, designationId, role }
export const createMasterUser: Handler = (ctx) => {
  requireAdmin(ctx);
  const b = bodyOf<{ employeeId: string; name: string; email: string; managerId: number | null; departmentId: number; designationId: number; role: Role }>(ctx);
  const details: Record<string, string> = {};
  if (!b.name || b.name.trim().length < 2) details.name = 'Enter the full name.';
  if (!b.email || !/^\S+@\S+\.\S+$/.test(b.email)) details.email = 'Enter a valid email.';
  if (!b.employeeId || !b.employeeId.trim()) details.employeeId = 'Employee ID is required.';
  if (!db.departments.some((d) => d.id === Number(b.departmentId) && !d.deletedAt)) details.departmentId = 'Choose a department.';
  if (!db.designations.some((d) => d.id === Number(b.designationId) && !d.deletedAt)) details.designationId = 'Choose a designation.';
  if (Object.keys(details).length) throw fail(details);
  const live = db.users.filter((u) => !u.deletedAt);
  if (live.some((u) => u.email.toLowerCase() === (b.email as string).toLowerCase())) throw httpError(409, 'EMAIL_TAKEN', 'This email is already used.', { email: 'Email already in use.' });
  if (live.some((u) => u.employeeId === (b.employeeId as string).trim())) throw httpError(409, 'EMPLOYEE_ID_TAKEN', 'This employee ID is already used.', { employeeId: 'Employee ID already in use.' });
  const row = {
    id: nextId(db.users), employeeId: (b.employeeId as string).trim(), name: (b.name as string).trim(), email: (b.email as string).trim(),
    managerId: b.managerId ? Number(b.managerId) : null, departmentId: Number(b.departmentId), designationId: Number(b.designationId),
    aboutMe: '', skills: '', role: b.role === 'admin' ? ('admin' as const) : ('member' as const), status: 'active' as const, avatarUrl: null, deletedAt: null, createdAt: nowIso(),
  };
  db.users.push(row);
  return toPerson(row);
};

// TODO(BACKEND): PATCH /admin/master/users/{id}  { status?, managerId? }  (rejects manager cycles)
export const updateMasterUser: Handler = (ctx) => {
  const admin = requireAdmin(ctx);
  const u = findUser(intParam(ctx, 'id'));
  if (!u || u.deletedAt) throw httpError(404, 'USER_NOT_FOUND', 'This user does not exist.');
  const b = bodyOf<{ status: 'active' | 'inactive'; managerId: number | null }>(ctx);
  if (b.managerId !== undefined) {
    if (wouldCreateManagerCycle(u.id, b.managerId)) throw httpError(409, 'MANAGER_CYCLE', 'That manager would create a reporting loop.');
    u.managerId = b.managerId;
  }
  if (b.status) {
    if (b.status === 'inactive' && u.id === admin.id) throw httpError(409, 'CANNOT_DEACTIVATE_SELF', 'You cannot deactivate yourself.');
    u.status = b.status;
  }
  return toPerson(u);
};

// TODO(BACKEND): POST /admin/master/departments  { code, name, type, parentId, headId }
export const createMasterDepartment: Handler = (ctx) => {
  requireAdmin(ctx);
  const b = bodyOf<{ code: string; name: string; type: DepartmentType; parentId: number | null; headId: number | null }>(ctx);
  const details: Record<string, string> = {};
  if (!b.code || !b.code.trim()) details.code = 'Code is required.';
  if (!b.name || b.name.trim().length < 2) details.name = 'Name is required.';
  if (b.type !== 'division' && b.type !== 'department') details.type = 'Choose division or department.';
  if (Object.keys(details).length) throw fail(details);
  if (db.departments.some((d) => !d.deletedAt && d.code.toLowerCase() === (b.code as string).trim().toLowerCase()))
    throw httpError(409, 'CODE_TAKEN', 'This department code is already used.', { code: 'Code already in use.' });
  const row = { id: nextId(db.departments), code: (b.code as string).trim().toUpperCase(), name: (b.name as string).trim(), type: b.type as DepartmentType, parentId: b.parentId ? Number(b.parentId) : null, headId: b.headId ? Number(b.headId) : null, status: 'active' as const, deletedAt: null };
  db.departments.push(row);
  return { id: row.id };
};

// TODO(BACKEND): PATCH /admin/master/departments/{id}  { status?, parentId? }  (rejects parent cycles)
export const updateMasterDepartment: Handler = (ctx) => {
  requireAdmin(ctx);
  const d = db.departments.find((x) => x.id === intParam(ctx, 'id') && !x.deletedAt);
  if (!d) throw httpError(404, 'DEPARTMENT_NOT_FOUND', 'This department does not exist.');
  const b = bodyOf<{ status: 'active' | 'inactive'; parentId: number | null }>(ctx);
  if (b.parentId !== undefined) {
    if (wouldCreateParentCycle(d.id, b.parentId)) throw httpError(409, 'PARENT_CYCLE', 'That parent would create a loop in the hierarchy.');
    d.parentId = b.parentId;
  }
  if (b.status) d.status = b.status;
  return { id: d.id };
};

// TODO(BACKEND): POST /admin/master/designations  { title, jobFamily, level, description }
export const createMasterDesignation: Handler = (ctx) => {
  requireAdmin(ctx);
  const b = bodyOf<{ title: string; jobFamily: string; level: string; description: string }>(ctx);
  const details: Record<string, string> = {};
  if (!b.title || b.title.trim().length < 2) details.title = 'Title is required.';
  if (!b.jobFamily || !b.jobFamily.trim()) details.jobFamily = 'Job family is required.';
  if (!b.level || !/^L[1-8]$/.test(b.level)) details.level = 'Level must be L1 … L8.';
  if (Object.keys(details).length) throw fail(details);
  const row = { id: nextId(db.designations), title: (b.title as string).trim(), jobFamily: (b.jobFamily as string).trim(), level: b.level as string, description: (b.description ?? '').trim(), deletedAt: null };
  db.designations.push(row);
  return { id: row.id };
};

// TODO(BACKEND): DELETE /admin/master/designations/{id}  (soft delete; blocked while users hold it)
export const deleteMasterDesignation: Handler = (ctx) => {
  requireAdmin(ctx);
  const d = db.designations.find((x) => x.id === intParam(ctx, 'id') && !x.deletedAt);
  if (!d) throw httpError(404, 'DESIGNATION_NOT_FOUND', 'This designation does not exist.');
  if (db.users.some((u) => !u.deletedAt && u.designationId === d.id))
    throw httpError(409, 'DESIGNATION_IN_USE', 'People still hold this designation. Reassign them first.');
  d.deletedAt = nowIso();
  return { ok: true };
};
