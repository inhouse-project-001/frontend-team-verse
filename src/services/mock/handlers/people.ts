import type { DepartmentNodeDto, PersonSummary, UserProfile } from '@/types/api';
import { httpError } from '../errors';
import { db } from '../mockDb';
import { findUser, isLiveUser } from '../rules';
import { liveUsers, toDepartmentNode, toPerson, toProfile } from '../views';
import { bodyOf, intParam, requireViewer } from './types';
import type { Handler } from './types';

// TODO(BACKEND): GET /users?search=&status=&departmentId= → PersonSummary[]
export const listUsers: Handler = (ctx) => {
  const q = (ctx.query.search ?? '').trim().toLowerCase();
  const status = ctx.query.status;
  const dept = ctx.query.departmentId ? Number(ctx.query.departmentId) : null;
  const out: PersonSummary[] = liveUsers()
    .filter((u) => (status ? u.status === status : true))
    .filter((u) => (dept ? u.departmentId === dept : true))
    .map(toPerson)
    .filter((p) =>
      q
        ? [p.name, p.email, p.employeeId, p.designationTitle, p.skills.join(' ')]
            .join(' ')
            .toLowerCase()
            .includes(q)
        : true,
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  return out;
};

// TODO(BACKEND): GET /users/{id} → UserProfile
export const getProfile: Handler = (ctx): UserProfile => {
  const viewer = requireViewer(ctx);
  const user = findUser(intParam(ctx, 'id'));
  if (!user || !isLiveUser(user)) throw httpError(404, 'USER_NOT_FOUND', 'This employee does not exist.');
  return toProfile(user, viewer.id);
};

// TODO(BACKEND): PATCH /users/me  { aboutMe, skills }  → UserProfile  (only these two fields are user-editable)
export const updateMyProfile: Handler = (ctx): UserProfile => {
  const viewer = requireViewer(ctx);
  const b = bodyOf<{ aboutMe: string; skills: string }>(ctx);
  const details: Record<string, string> = {};
  if (typeof b.aboutMe !== 'string' || b.aboutMe.trim().length < 10)
    details.aboutMe = 'Write at least 10 characters.';
  else if (b.aboutMe.length > 600) details.aboutMe = 'Keep it under 600 characters.';
  if (typeof b.skills !== 'string') details.skills = 'Skills must be a comma-separated list.';
  if (Object.keys(details).length) throw httpError(422, 'VALIDATION_ERROR', 'Please fix the highlighted fields.', details);
  viewer.aboutMe = (b.aboutMe as string).trim();
  viewer.skills = (b.skills as string)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .join(', ');
  return toProfile(viewer, viewer.id);
};

// TODO(BACKEND): GET /hierarchy/reporting → PersonSummary[] (flat list; client builds the tree from managerId)
export const reportingLine: Handler = (ctx) => {
  requireViewer(ctx);
  return liveUsers().map(toPerson);
};

// TODO(BACKEND): GET /hierarchy/departments → DepartmentNodeDto[] (flat list; client builds the tree from parentId)
export const departmentTree: Handler = (ctx) => {
  requireViewer(ctx);
  return db.departments
    .filter((d) => !d.deletedAt)
    .map((d) => toDepartmentNode(d.id))
    .filter((n): n is DepartmentNodeDto => !!n);
};
