/** Maps raw DB rows to the DTOs the API returns (the shapes in src/types/api.ts). */
import type {
  DepartmentNodeDto,
  JoinRequestView,
  ModuleView,
  PersonSummary,
  SessionUser,
  TeamSummary,
  UserProfile,
} from '@/types/api';
import type { JoinRequest, LearningModule, Team, User } from '@/types/domain';
import { splitSkills } from '@/utils/format';
import { db } from './mockDb';
import {
  activeMembership,
  departmentSubtreeIds,
  findTeam,
  findUser,
  isActiveUser,
  isLiveUser,
  pendingRequestFor,
  teamMemberUsers,
} from './rules';

export const toPerson = (u: User): PersonSummary => {
  const d = db.designations.find((x) => x.id === u.designationId);
  const dep = db.departments.find((x) => x.id === u.departmentId);
  return {
    id: u.id,
    employeeId: u.employeeId,
    name: u.name,
    email: u.email,
    avatarUrl: u.avatarUrl,
    designationTitle: d?.title ?? '—',
    level: d?.level ?? '',
    jobFamily: d?.jobFamily ?? '',
    departmentId: u.departmentId,
    departmentName: dep?.name ?? '—',
    managerId: u.managerId,
    status: u.status,
    role: u.role,
    skills: splitSkills(u.skills),
  };
};

export const toSessionUser = (u: User): SessionUser => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  avatarUrl: u.avatarUrl,
  designationTitle: db.designations.find((d) => d.id === u.designationId)?.title ?? '—',
});

export const departmentPath = (departmentId: number): string[] => {
  const path: string[] = [];
  let cursor = db.departments.find((d) => d.id === departmentId);
  while (cursor) {
    path.unshift(cursor.name);
    const parentId: number | null = cursor.parentId;
    cursor = parentId === null ? undefined : db.departments.find((d) => d.id === parentId);
  }
  return path;
};

export const completenessOf = (u: User) => {
  const checklist = [
    { label: 'About me written', done: u.aboutMe.trim().length >= 40 },
    { label: 'At least 5 skills added', done: splitSkills(u.skills).length >= 5 },
    { label: 'Manager assigned', done: u.managerId !== null },
    { label: 'Designation assigned', done: !!u.designationId },
  ];
  const percent = Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100);
  return { percent, checklist };
};

export const toProfile = (u: User, viewerId: number): UserProfile => {
  const manager = u.managerId ? findUser(u.managerId) : undefined;
  const teams = db.memberships
    .filter((m) => m.userId === u.id && !m.deletedAt)
    .map((m) => findTeam(m.teamId))
    .filter((t): t is Team => !!t && t.status === 'active')
    .map((t) => ({ id: t.id, name: t.name, isLead: t.leadId === u.id }));
  return {
    ...toPerson(u),
    aboutMe: u.aboutMe,
    skillsText: u.skills,
    departmentPath: departmentPath(u.departmentId),
    manager: manager ? toPerson(manager) : null,
    teams,
    completeness: completenessOf(u),
    isSelf: u.id === viewerId,
  };
};

export const toTeamSummary = (t: Team, viewerId: number | null): TeamSummary => {
  const members = teamMemberUsers(t.id);
  const lead = findUser(t.leadId);
  const pending = viewerId ? pendingRequestFor(viewerId, t.id) : undefined;
  const viewerState = !viewerId
    ? 'none'
    : t.leadId === viewerId
      ? 'lead'
      : activeMembership(viewerId, t.id)
        ? 'member'
        : pending
          ? 'pending'
          : 'none';
  return {
    id: t.id,
    name: t.name,
    description: t.description,
    domain: t.domain,
    status: t.status,
    memberCount: members.length,
    moduleCount: db.modules.filter((m) => m.teamId === t.id && !m.deletedAt).length,
    createdAt: t.createdAt,
    lead: lead ? toPerson(lead) : null,
    viewerState,
    pendingRequestId: pending?.id ?? null,
    previewMembers: members.slice(0, 3).map(toPerson),
  };
};

export const toModuleView = (m: LearningModule): ModuleView => ({
  id: m.id,
  teamId: m.teamId,
  title: m.title,
  description: m.description,
  type: m.type,
  url: m.url,
  position: m.position,
});

export const toRequestView = (r: JoinRequest): JoinRequestView => {
  const user = findUser(r.userId);
  const team = db.teams.find((t) => t.id === r.teamId);
  const decider = r.decidedBy ? findUser(r.decidedBy) : undefined;
  if (!user || !team) throw new Error(`Join request ${r.id} references a missing user or team`);
  return {
    id: r.id,
    status: r.status,
    message: r.message,
    reason: r.reason,
    createdAt: r.createdAt,
    decidedAt: r.decidedAt,
    decidedByName: decider?.name ?? null,
    user: toPerson(user),
    team: { id: team.id, name: team.name, status: team.status },
  };
};

export const toDepartmentNode = (id: number): DepartmentNodeDto | null => {
  const d = db.departments.find((x) => x.id === id && !x.deletedAt);
  if (!d) return null;
  const head = d.headId ? findUser(d.headId) : undefined;
  const ids = departmentSubtreeIds(d.id);
  return {
    id: d.id,
    code: d.code,
    name: d.name,
    type: d.type,
    parentId: d.parentId,
    status: d.status,
    head: head ? toPerson(head) : null,
    headcount: db.users.filter((u) => isActiveUser(u) && ids.includes(u.departmentId)).length,
  };
};

export const liveUsers = (): User[] => db.users.filter(isLiveUser);
