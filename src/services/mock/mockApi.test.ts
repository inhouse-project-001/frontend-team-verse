import { describe, expect, it } from 'vitest';
import { dispatchMock } from './router';

const MEERA = 'mock-token-3';
const NEHA = 'mock-token-12';
const PRIYA = 'mock-token-2';
const call = (method: string, url: string, token: string | null, body?: unknown) => dispatchMock({ method, url, token, body });
const code = (r: { data: unknown }) => (r.data as { code: string }).code;
const join = (token: string, teamId: number, message = 'I would love to contribute to this team.') => call('POST', `/teams/${teamId}/join-requests`, token, { message });

describe('mock API – authentication', () => {
  it('logs in with valid credentials', () => {
    const r = call('POST', '/auth/login', null, { email: 'Meera.Iyer@company.com', password: 'Password@123' });
    expect(r.status).toBe(200);
    expect((r.data as { accessToken: string }).accessToken).toBe('mock-token-3');
  });
  it('rejects bad credentials and counts attempts', () => {
    const r = call('POST', '/auth/login', null, { email: 'meera.iyer@company.com', password: 'x' });
    expect(r.status).toBe(401);
    expect((r.data as { details: { attemptsLeft: string } }).details.attemptsLeft).toBe('2');
  });
  it('blocks inactive accounts', () => {
    expect(code(call('POST', '/auth/login', null, { email: 'karan.malhotra@company.com', password: 'Password@123' }))).toBe('ACCOUNT_INACTIVE');
  });
  it('requires a session for protected endpoints and admin for admin endpoints', () => {
    expect(call('GET', '/dashboard', null).status).toBe(401);
    expect(call('GET', '/admin/dashboard', MEERA).status).toBe(403);
  });
});

describe('mock API – join request rules (user-flow diagram)', () => {
  it('creates a pending request', () => expect((join(MEERA, 4).data as { status: string }).status).toBe('pending'));
  it('rejects an existing member', () => expect(code(join(MEERA, 1))).toBe('ALREADY_MEMBER'));
  it('rejects a duplicate pending request', () => expect(code(join(MEERA, 5))).toBe('REQUEST_PENDING'));
  it('rejects archived teams', () => expect(code(join(MEERA, 9))).toBe('TEAM_UNAVAILABLE'));
  it('validates the message length', () => expect(join(MEERA, 4, 'short').status).toBe(422));
  it('lets the requester cancel, then request again', () => {
    const id = (join(MEERA, 4).data as { id: number }).id;
    expect(call('PATCH', `/join-requests/${id}/cancel`, MEERA).status).toBe(200);
    expect(join(MEERA, 4).status).toBe(200);
  });
});

describe('mock API – admin approval', () => {
  it('forbids members from deciding', () => expect(call('POST', '/join-requests/5/decision', MEERA, { decision: 'approve' }).status).toBe(403));
  it('approve creates the membership', () => {
    expect(call('POST', '/join-requests/5/decision', NEHA, { decision: 'approve' }).status).toBe(200);
    expect((call('GET', '/teams/5', 'mock-token-5').data as { viewer: { state: string } }).viewer.state).toBe('member');
  });
  it('reject needs a reason and stores it', () => {
    expect(call('POST', '/join-requests/5/decision', NEHA, { decision: 'reject' }).status).toBe(422);
    const r = call('POST', '/join-requests/5/decision', NEHA, { decision: 'reject', reason: 'At capacity' });
    expect((r.data as { reason: string }).reason).toBe('At capacity');
  });
  it('cannot decide twice', () => {
    call('POST', '/join-requests/5/decision', NEHA, { decision: 'approve' });
    expect(call('POST', '/join-requests/5/decision', NEHA, { decision: 'approve' }).status).toBe(409);
  });
});

describe('mock API – leaving teams and learning modules', () => {
  it('a lead cannot leave', () => expect(code(call('DELETE', '/teams/1/membership', PRIYA))).toBe('LEAD_CANNOT_LEAVE'));
  it('a member can leave', () => expect(call('DELETE', '/teams/1/membership', MEERA).status).toBe(200));
  it('only lead/admin manage modules', () => {
    const body = { title: 'New guide', type: 'doc', url: 'https://x.io', description: '' };
    expect(call('POST', '/teams/1/modules', MEERA, body).status).toBe(403);
    expect((call('POST', '/teams/1/modules', PRIYA, body).data as { position: number }).position).toBe(4);
  });
  it('reorder needs the full list', () => {
    expect(call('PUT', '/teams/1/modules/order', NEHA, { moduleIds: [7, 6, 5] }).status).toBe(200);
    expect(call('PUT', '/teams/1/modules/order', NEHA, { moduleIds: [7, 6] }).status).toBe(422);
  });
});

describe('mock API – admin guard-rails', () => {
  it('blocks deleting a team lead / department head', () => {
    expect(code(call('DELETE', '/admin/users/2', NEHA))).toBe('USER_LEADS_TEAM');
    expect(code(call('DELETE', '/admin/users/6', NEHA))).toBe('USER_HEADS_DEPARTMENT');
  });
  it('blocks deleting someone with active reports', () => {
    call('POST', '/admin/master/users', NEHA, { employeeId: 'EMP-99999', name: 'New Hire', email: 'new.hire@company.com', managerId: 3, departmentId: 2, designationId: 4, role: 'member' });
    expect(code(call('DELETE', '/admin/users/3', NEHA))).toBe('USER_HAS_REPORTS');
  });
  it('soft-deletes a plain user', () => {
    expect(call('DELETE', '/admin/users/20', NEHA).status).toBe(200);
    expect(call('GET', '/users/20', NEHA).status).toBe(404);
  });
  it('enforces unique team names and adds the lead as member', () => {
    expect(code(call('POST', '/admin/teams', NEHA, { name: 'Platform Engineering', domain: 'x', leadId: 3 }))).toBe('NAME_TAKEN');
    const created = call('POST', '/admin/teams', NEHA, { name: 'Brand New', domain: 'Misc', description: '', leadId: 3 });
    const id = (created.data as { id: number }).id;
    expect((call('GET', `/teams/${id}`, MEERA).data as { viewer: { state: string } }).viewer.state).toBe('lead');
  });
  it('rejects inactive leads and reporting / parent cycles', () => {
    expect(call('PATCH', '/admin/teams/1/lead', NEHA, { leadId: 22 }).status).toBe(422);
    expect(code(call('PATCH', '/admin/master/users/1', NEHA, { managerId: 3 }))).toBe('MANAGER_CYCLE');
    expect(code(call('PATCH', '/admin/master/departments/1', NEHA, { parentId: 2 }))).toBe('PARENT_CYCLE');
  });
});

describe('mock API – derived data', () => {
  it('only profile fields aboutMe/skills are editable', () => {
    const r = call('PATCH', '/users/me', MEERA, { aboutMe: 'Updated about me text.', skills: ' React,  Go ,, ' });
    expect((r.data as { skills: string[] }).skills).toEqual(['React', 'Go']);
  });
  it('dashboard figures come from the data', () => {
    const d = call('GET', '/dashboard', MEERA).data as { stats: { myTeams: number; pendingRequests: number }; reportingLine: { name: string }[] };
    expect(d.stats.myTeams).toBe(3);
    expect(d.stats.pendingRequests).toBe(1);
    expect(d.reportingLine.map((p) => p.name)).toEqual(['Aarav Mehta', 'Priya Nair', 'Meera Iyer']);
  });
  it('returns flat hierarchy lists and rolled-up headcounts', () => {
    expect((call('GET', '/hierarchy/reporting', MEERA).data as unknown[]).length).toBe(22);
    const nodes = call('GET', '/hierarchy/departments', MEERA).data as { id: number; headcount: number }[];
    expect(nodes.find((n) => n.id === 1)?.headcount).toBe(18);
  });
});
