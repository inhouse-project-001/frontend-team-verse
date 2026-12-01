import type { LoginRequest } from '@/types/api';
import { httpError } from '../errors';
import { MOCK_PASSWORD } from '../db/seed';
import { db } from '../mockDb';
import { toSessionUser } from '../views';
import { bodyOf, requireViewer } from './types';
import type { Handler } from './types';

export const MAX_LOGIN_ATTEMPTS = 3;

// TODO(BACKEND): POST /auth/login  → request: LoginRequest → response: LoginResponse
export const login: Handler = (ctx) => {
  const b = bodyOf<LoginRequest>(ctx);
  const email = (b.email ?? '').trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === email && !u.deletedAt);
  if (!user || b.password !== MOCK_PASSWORD) {
    const used = (db.loginAttempts[email] ?? 0) + 1;
    db.loginAttempts[email] = used;
    throw httpError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password.', {
      attemptsLeft: String(Math.max(0, MAX_LOGIN_ATTEMPTS - used)),
    });
  }
  if (user.status !== 'active') {
    throw httpError(403, 'ACCOUNT_INACTIVE', 'Your account is inactive. Contact an admin.');
  }
  db.loginAttempts[email] = 0;
  return { user: toSessionUser(user), accessToken: `mock-token-${user.id}` };
};

// TODO(BACKEND): POST /auth/logout (clears the session cookie)
export const logout: Handler = () => ({ ok: true });

// TODO(BACKEND): GET /auth/me → SessionUser
export const me: Handler = (ctx) => toSessionUser(requireViewer(ctx));
