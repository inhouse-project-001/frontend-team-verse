import { MockHttpError } from './errors';
import { db } from './mockDb';
import { isActiveUser } from './rules';
import * as admin from './handlers/admin';
import * as auth from './handlers/auth';
import * as dashboard from './handlers/dashboard';
import * as notifications from './handlers/notifications';
import * as people from './handlers/people';
import * as requests from './handlers/requests';
import * as teams from './handlers/teams';
import type { Handler } from './handlers/types';

interface Route {
  method: string;
  regex: RegExp;
  keys: string[];
  handler: Handler;
}

const define = (method: string, path: string, handler: Handler): Route => {
  const keys: string[] = [];
  const pattern = path.replace(/:([a-zA-Z]+)/g, (_m, k: string) => {
    keys.push(k);
    return '([^/]+)';
  });
  return { method, regex: new RegExp(`^${pattern}$`), keys, handler };
};

/**
 * Route table of the mock API.
 * The paths are PROPOSED contracts – see docs/api-contracts.md. They must be confirmed with the
 * FastAPI team; changing a path only requires editing the matching RTK Query endpoint.
 */
const routes: Route[] = [
  define('POST', '/auth/login', auth.login),
  define('POST', '/auth/logout', auth.logout),
  define('GET', '/auth/me', auth.me),
  define('GET', '/users', people.listUsers),
  define('PATCH', '/users/me', people.updateMyProfile),
  define('GET', '/users/:id', people.getProfile),
  define('GET', '/hierarchy/reporting', people.reportingLine),
  define('GET', '/hierarchy/departments', people.departmentTree),
  define('GET', '/dashboard', dashboard.memberDashboard),
  define('GET', '/admin/dashboard', dashboard.adminDashboard),
  define('GET', '/teams', teams.listTeams),
  define('GET', '/teams/:id', teams.getTeam),
  define('DELETE', '/teams/:id/membership', teams.leaveTeam),
  define('POST', '/teams/:id/join-requests', requests.createJoinRequest),
  define('POST', '/teams/:id/modules', teams.addModule),
  define('PUT', '/teams/:id/modules/order', teams.reorderModules),
  define('PATCH', '/teams/:id/modules/:moduleId', teams.updateModule),
  define('DELETE', '/teams/:id/modules/:moduleId', teams.removeModule),
  define('GET', '/join-requests', requests.listJoinRequests),
  define('PATCH', '/join-requests/:id/cancel', requests.cancelJoinRequest),
  define('POST', '/join-requests/:id/decision', requests.decideJoinRequest),
  define('GET', '/notifications', notifications.listNotifications),
  define('POST', '/notifications/read-all', notifications.markAllRead),
  define('POST', '/admin/teams', admin.createTeam),
  define('PATCH', '/admin/teams/:id/lead', admin.changeLead),
  define('DELETE', '/admin/users/:id', admin.deleteUser),
  define('GET', '/admin/master/users', admin.listMasterUsers),
  define('POST', '/admin/master/users', admin.createMasterUser),
  define('PATCH', '/admin/master/users/:id', admin.updateMasterUser),
  define('GET', '/admin/master/departments', admin.listMasterDepartments),
  define('POST', '/admin/master/departments', admin.createMasterDepartment),
  define('PATCH', '/admin/master/departments/:id', admin.updateMasterDepartment),
  define('GET', '/admin/master/designations', admin.listMasterDesignations),
  define('POST', '/admin/master/designations', admin.createMasterDesignation),
  define('DELETE', '/admin/master/designations/:id', admin.deleteMasterDesignation),
];

export interface MockResponse {
  status: number;
  data: unknown;
}
export interface MockRequest {
  method: string;
  url: string;
  query?: Record<string, string | undefined>;
  body?: unknown;
  token?: string | null;
}

export const viewerFromToken = (token: string | null | undefined) => {
  const match = /^mock-token-(\d+)$/.exec(token ?? '');
  if (!match) return null;
  const user = db.users.find((u) => u.id === Number(match[1]));
  return user && isActiveUser(user) ? user : null;
};

/** Pure request → response function (no timers, no RTK) so it is easy to unit-test. */
export const dispatchMock = (req: MockRequest): MockResponse => {
  const [path, search = ''] = req.url.split('?');
  const query: Record<string, string | undefined> = { ...(req.query ?? {}) };
  new URLSearchParams(search).forEach((v, k) => {
    query[k] = v;
  });
  const method = req.method.toUpperCase();
  for (const route of routes) {
    if (route.method !== method) continue;
    const m = route.regex.exec(path);
    if (!m) continue;
    const params: Record<string, string> = {};
    route.keys.forEach((k, i) => {
      params[k] = decodeURIComponent(m[i + 1]);
    });
    try {
      const data = route.handler({ params, query, body: req.body, viewer: viewerFromToken(req.token) });
      return { status: 200, data };
    } catch (e) {
      if (e instanceof MockHttpError) {
        return { status: e.status, data: { code: e.code, message: e.message, details: e.details } };
      }
      throw e;
    }
  }
  return { status: 404, data: { code: 'NOT_FOUND', message: `No mock handler for ${method} ${path}` } };
};
