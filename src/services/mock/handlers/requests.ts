import type { JoinRequestView } from '@/types/api';
import type { JoinRequestStatus } from '@/types/domain';
import { httpError } from '../errors';
import { clone, db, nextId, nowIso } from '../mockDb';
import { activeMembership, findTeam, pendingRequestFor } from '../rules';
import { toRequestView } from '../views';
import { bodyOf, intParam, requireAdmin, requireViewer } from './types';
import type { Handler } from './types';

export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 300;

/**
 * TODO(BACKEND): POST /teams/{id}/join-requests  { message }  → JoinRequestView
 * Rule order follows the user-flow diagram:
 *   already an active member → 409 ALREADY_MEMBER
 *   pending request exists   → 409 REQUEST_PENDING
 *   team not active / deleted → 409 TEAM_UNAVAILABLE
 */
export const createJoinRequest: Handler = (ctx): JoinRequestView => {
  const viewer = requireViewer(ctx);
  const team = findTeam(intParam(ctx, 'id'));
  if (!team) throw httpError(409, 'TEAM_UNAVAILABLE', 'This team is not accepting requests.');
  const message = (bodyOf<{ message: string }>(ctx).message ?? '').trim();
  if (message.length < MESSAGE_MIN || message.length > MESSAGE_MAX) {
    throw httpError(422, 'VALIDATION_ERROR', 'Please fix the highlighted fields.', {
      message: `Write between ${MESSAGE_MIN} and ${MESSAGE_MAX} characters.`,
    });
  }
  if (activeMembership(viewer.id, team.id) || team.leadId === viewer.id)
    throw httpError(409, 'ALREADY_MEMBER', 'You are already a member of this team.');
  if (pendingRequestFor(viewer.id, team.id))
    throw httpError(409, 'REQUEST_PENDING', 'You already have a pending request for this team.');
  if (team.status !== 'active')
    throw httpError(409, 'TEAM_UNAVAILABLE', 'This team is not accepting requests.');
  const row = {
    id: nextId(db.joinRequests),
    userId: viewer.id,
    teamId: team.id,
    status: 'pending' as JoinRequestStatus,
    message,
    decidedBy: null,
    decidedAt: null,
    reason: null,
    createdAt: nowIso(),
  };
  db.joinRequests.push(row);
  return toRequestView(row);
};

// TODO(BACKEND): GET /join-requests?scope=mine|pending  (pending = admin queue) → JoinRequestView[]
export const listJoinRequests: Handler = (ctx) => {
  const viewer = requireViewer(ctx);
  const scope = ctx.query.scope ?? 'mine';
  if (scope === 'pending') {
    requireAdmin(ctx);
    return db.joinRequests
      .filter((r) => r.status === 'pending')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toRequestView);
  }
  return db.joinRequests
    .filter((r) => r.userId === viewer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(toRequestView);
};

// TODO(BACKEND): PATCH /join-requests/{id}/cancel  (requester only, while pending)
export const cancelJoinRequest: Handler = (ctx) => {
  const viewer = requireViewer(ctx);
  const r = db.joinRequests.find((x) => x.id === intParam(ctx, 'id'));
  if (!r || r.userId !== viewer.id) throw httpError(404, 'REQUEST_NOT_FOUND', 'This request does not exist.');
  if (r.status !== 'pending') throw httpError(409, 'NOT_PENDING', 'Only pending requests can be cancelled.');
  r.status = 'cancelled';
  return toRequestView(r);
};

/**
 * TODO(BACKEND): POST /join-requests/{id}/decision  { decision: 'approve'|'reject', reason? }
 * Approve = ONE transaction: set status + decided_by/decided_at AND insert the team membership.
 */
export const decideJoinRequest: Handler = (ctx) => {
  const admin = requireAdmin(ctx);
  const r = db.joinRequests.find((x) => x.id === intParam(ctx, 'id'));
  if (!r) throw httpError(404, 'REQUEST_NOT_FOUND', 'This request does not exist.');
  if (r.status !== 'pending') throw httpError(409, 'NOT_PENDING', 'This request has already been decided.');
  const b = bodyOf<{ decision: 'approve' | 'reject'; reason: string }>(ctx);
  if (b.decision === 'reject') {
    const reason = (b.reason ?? '').trim();
    if (reason.length < 3) throw httpError(422, 'VALIDATION_ERROR', 'A reason is required.', { reason: 'Add a short reason.' });
    r.status = 'rejected';
    r.decidedBy = admin.id;
    r.decidedAt = nowIso();
    r.reason = reason;
    return toRequestView(r);
  }
  if (b.decision !== 'approve') throw httpError(422, 'VALIDATION_ERROR', 'Decision must be approve or reject.');
  const snapshot = { request: clone(r), memberships: db.memberships.length };
  try {
    const team = findTeam(r.teamId);
    if (!team || team.status !== 'active') throw httpError(409, 'TEAM_UNAVAILABLE', 'This team is not accepting members.');
    if (activeMembership(r.userId, r.teamId)) throw httpError(409, 'ALREADY_MEMBER', 'The employee is already a member.');
    r.status = 'approved';
    r.decidedBy = admin.id;
    r.decidedAt = nowIso();
    db.memberships.push({ id: nextId(db.memberships), userId: r.userId, teamId: r.teamId, joinedAt: nowIso(), deletedAt: null });
  } catch (e) {
    Object.assign(r, snapshot.request); // rollback
    db.memberships.length = snapshot.memberships;
    throw e;
  }
  return toRequestView(r);
};
