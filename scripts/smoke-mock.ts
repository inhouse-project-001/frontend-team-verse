/* Runs the mock API business rules in plain Node: `npm run smoke` (tsx). No browser needed. */
import { dispatchMock, viewerFromToken } from '../src/services/mock/router';
import { resetMockDb } from '../src/services/mock/mockDb';

let passed = 0;
let failed = 0;
const t = (name: string, fn: () => void) => {
  try {
    resetMockDb();
    fn();
    passed += 1;
    console.log('  ✓', name);
  } catch (e) {
    failed += 1;
    console.log('  ✗', name, '\n     ', (e as Error).message);
  }
};
const eq = (a: unknown, b: unknown, msg = '') => {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg} expected ${JSON.stringify(b)} got ${JSON.stringify(a)}`);
};
const MEERA = 'mock-token-3';
const NEHA = 'mock-token-12';
const call = (method: string, url: string, token: string | null, body?: unknown) => dispatchMock({ method, url, token, body });
const login = (email: string, password: string) => call('POST', '/auth/login', null, { email, password });

console.log('auth');
t('valid login returns session user + token', () => {
  const r = login('meera.iyer@company.com', 'Password@123');
  eq(r.status, 200);
  eq((r.data as { accessToken: string }).accessToken, 'mock-token-3');
});
t('wrong password → 401 with attempts left', () => {
  const r = login('meera.iyer@company.com', 'nope');
  eq(r.status, 401);
  eq((r.data as { details: { attemptsLeft: string } }).details.attemptsLeft, '2');
});
t('inactive account → 403', () => eq(login('karan.malhotra@company.com', 'Password@123').status, 403));
t('unknown token is not a viewer', () => eq(viewerFromToken('x'), null));
t('/dashboard without token → 401', () => eq(call('GET', '/dashboard', null).status, 401));

console.log('join requests');
const join = (token: string, teamId: number, message = 'I would love to contribute to this team.') => call('POST', `/teams/${teamId}/join-requests`, token, { message });
t('creates pending request', () => eq(((join(MEERA, 4).data) as { status: string }).status, 'pending'));
t('already a member → 409 ALREADY_MEMBER', () => eq((join(MEERA, 1).data as { code: string }).code, 'ALREADY_MEMBER'));
t('pending exists → 409 REQUEST_PENDING', () => eq((join(MEERA, 5).data as { code: string }).code, 'REQUEST_PENDING'));
t('archived team → 409 TEAM_UNAVAILABLE', () => eq((join(MEERA, 9).data as { code: string }).code, 'TEAM_UNAVAILABLE'));
t('short message → 422', () => eq(join(MEERA, 4, 'short').status, 422));
t('requester can cancel; then can re-request', () => {
  const created = join(MEERA, 4).data as { id: number };
  eq(call('PATCH', `/join-requests/${created.id}/cancel`, MEERA).status, 200);
  eq(join(MEERA, 4).status, 200);
});

console.log('admin approval');
t('member cannot decide', () => eq(call('POST', '/join-requests/5/decision', MEERA, { decision: 'approve' }).status, 403));
t('approve adds membership in one step', () => {
  eq(call('POST', '/join-requests/5/decision', NEHA, { decision: 'approve' }).status, 200);
  const team = call('GET', '/teams/5', 'mock-token-5').data as { viewer: { state: string } };
  eq(team.viewer.state, 'member');
});
t('reject requires reason', () => eq(call('POST', '/join-requests/5/decision', NEHA, { decision: 'reject' }).status, 422));
t('reject stores reason', () => {
  const r = call('POST', '/join-requests/5/decision', NEHA, { decision: 'reject', reason: 'At capacity' });
  eq((r.data as { reason: string }).reason, 'At capacity');
});
t('cannot decide twice', () => {
  call('POST', '/join-requests/5/decision', NEHA, { decision: 'approve' });
  eq(call('POST', '/join-requests/5/decision', NEHA, { decision: 'approve' }).status, 409);
});

console.log('leave team & modules');
t('lead cannot leave', () => eq((call('DELETE', '/teams/1/membership', 'mock-token-2').data as { code: string }).code, 'LEAD_CANNOT_LEAVE'));
t('member can leave', () => eq(call('DELETE', '/teams/1/membership', MEERA).status, 200));
t('member cannot manage modules', () => eq(call('POST', '/teams/1/modules', MEERA, { title: 'abc', type: 'doc', url: 'https://x.io' }).status, 403));
t('lead can add module at next position', () => {
  const r = call('POST', '/teams/1/modules', 'mock-token-2', { title: 'New guide', type: 'doc', url: 'https://x.io', description: '' });
  eq((r.data as { position: number }).position, 4);
});
t('admin can reorder modules', () => eq(call('PUT', '/teams/1/modules/order', NEHA, { moduleIds: [7, 6, 5] }).status, 200));
t('reorder rejects partial lists', () => eq(call('PUT', '/teams/1/modules/order', NEHA, { moduleIds: [7, 6] }).status, 422));

console.log('admin operations');
t('delete user blocked: leads a team', () => eq((call('DELETE', '/admin/users/2', NEHA).data as { code: string }).code, 'USER_LEADS_TEAM'));
t('delete user blocked: heads a department', () => eq((call('DELETE', '/admin/users/6', NEHA).data as { code: string }).code, 'USER_HEADS_DEPARTMENT'));
t('delete user blocked: has active reports', () => {
  const created = call('POST', '/admin/master/users', NEHA, { employeeId: 'EMP-99999', name: 'New Hire', email: 'new.hire@company.com', managerId: 3, departmentId: 2, designationId: 4, role: 'member' });
  eq(created.status, 200);
  eq((call('DELETE', '/admin/users/3', NEHA).data as { code: string }).code, 'USER_HAS_REPORTS');
});
t('delete a plain user soft-deletes memberships', () => {
  eq(call('DELETE', '/admin/users/20', NEHA).status, 200);
  eq(call('GET', '/users/20', NEHA).status, 404);
});
t('create team: unique name', () => eq((call('POST', '/admin/teams', NEHA, { name: 'Platform Engineering', domain: 'x', leadId: 3 }).data as { code: string }).code, 'NAME_TAKEN'));
t('create team adds lead as member', () => {
  const r = call('POST', '/admin/teams', NEHA, { name: 'Brand New', domain: 'Misc', description: '', leadId: 3 });
  eq(r.status, 200);
  const id = (r.data as { id: number }).id;
  eq((call('GET', `/teams/${id}`, MEERA).data as { viewer: { state: string } }).viewer.state, 'lead');
});
t('change lead rejects inactive user', () => eq(call('PATCH', '/admin/teams/1/lead', NEHA, { leadId: 22 }).status, 422));
t('manager cycle rejected', () => eq((call('PATCH', '/admin/master/users/1', NEHA, { managerId: 3 }).data as { code: string }).code, 'MANAGER_CYCLE'));
t('department cycle rejected', () => eq((call('PATCH', '/admin/master/departments/1', NEHA, { parentId: 2 }).data as { code: string }).code, 'PARENT_CYCLE'));

console.log('profile / dashboard / hierarchy');
t('profile update only edits aboutMe + skills', () => {
  const r = call('PATCH', '/users/me', MEERA, { aboutMe: 'Updated about me text.', skills: ' React,  Go ,, ' });
  eq((r.data as { skills: string[] }).skills, ['React', 'Go']);
});
t('dashboard is derived from data', () => {
  const d = call('GET', '/dashboard', MEERA).data as { stats: { myTeams: number; pendingRequests: number }; reportingLine: { name: string }[] };
  eq(d.stats.myTeams, 3);
  eq(d.stats.pendingRequests, 1);
  eq(d.reportingLine.map((p) => p.name), ['Aarav Mehta', 'Priya Nair', 'Meera Iyer']);
});
t('reporting hierarchy returns a flat list', () => eq((call('GET', '/hierarchy/reporting', MEERA).data as unknown[]).length, 22));
t('department headcount rolls up to division', () => {
  const nodes = call('GET', '/hierarchy/departments', MEERA).data as { id: number; headcount: number }[];
  // Engineering Division + Platform + Data + QA + Cloud + Analytics, active users only (22 users, 1 inactive, 4 in design/ux)
  eq(nodes.find((n) => n.id === 1)?.headcount, 18);
  eq(nodes.find((n) => n.id === 2)?.headcount, 3);
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
