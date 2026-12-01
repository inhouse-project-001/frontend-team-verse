import type { NotificationItem } from '@/types/api';
import { db } from '../mockDb';
import { toRequestView } from '../views';
import { requireViewer } from './types';
import type { Handler } from './types';

// TODO(BACKEND): GET /notifications → NotificationItem[]
export const listNotifications: Handler = (ctx): NotificationItem[] => {
  const viewer = requireViewer(ctx);
  const read = db.readNotifications[viewer.id] ?? [];
  const items: NotificationItem[] = [];
  db.joinRequests
    .filter((r) => r.userId === viewer.id && (r.status === 'approved' || r.status === 'rejected'))
    .forEach((r) => {
      const v = toRequestView(r);
      const id = `req-${r.id}`;
      items.push({
        id,
        kind: r.status === 'approved' ? 'request-approved' : 'request-rejected',
        title: r.status === 'approved' ? 'Request approved' : 'Request rejected',
        message:
          r.status === 'approved'
            ? `You are now a member of ${v.team.name}.`
            : `${v.team.name}: ${r.reason ?? 'no reason given'}`,
        createdAt: r.decidedAt ?? r.createdAt,
        read: read.includes(id),
        link: `/teams/${v.team.id}`,
      });
    });
  if (viewer.role === 'admin') {
    db.joinRequests
      .filter((r) => r.status === 'pending')
      .forEach((r) => {
        const v = toRequestView(r);
        const id = `pend-${r.id}`;
        items.push({
          id,
          kind: 'request-pending',
          title: 'Join request waiting',
          message: `${v.user.name} → ${v.team.name}`,
          createdAt: r.createdAt,
          read: read.includes(id),
          link: '/admin',
        });
      });
  }
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

// TODO(BACKEND): POST /notifications/read-all
export const markAllRead: Handler = (ctx) => {
  const viewer = requireViewer(ctx);
  const all = (listNotifications(ctx) as NotificationItem[]).map((n) => n.id);
  db.readNotifications[viewer.id] = all;
  return { ok: true };
};
