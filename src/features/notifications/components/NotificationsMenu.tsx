import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, Inbox, X } from 'lucide-react';
import { useDisclosure } from '@/hooks/useDisclosure';
import { useDismiss } from '@/hooks/useClickOutside';
import { cn } from '@/utils/cn';
import { timeAgo } from '@/utils/format';
import { useGetNotificationsQuery, useMarkAllNotificationsReadMutation } from '../services/notificationsApi';

export function NotificationsMenu() {
  const { isOpen, close, toggle } = useDisclosure();
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, isOpen, close);
  const { data = [], isLoading, isError } = useGetNotificationsQuery();
  const [markAll, { isLoading: marking }] = useMarkAllNotificationsReadMutation();
  const unread = data.filter((n) => !n.read).length;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={isOpen}
        className="relative flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface-2 text-ink-secondary transition hover:text-ink"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && <span className="absolute right-2 top-2 h-[9px] w-[9px] rounded-full border-2 border-surface bg-accent-magenta" />}
      </button>
      {isOpen && (
        <div className="absolute right-0 z-40 mt-2 w-[min(360px,calc(100vw-2rem))] animate-pop-in rounded-lg border border-line bg-surface-2 p-2 shadow-card">
          <div className="flex items-center justify-between px-3 py-2">
            <p className="font-display text-h3 text-ink">Notifications</p>
            <button type="button" onClick={close} aria-label="Close notifications" className="text-ink-muted hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          </div>
          {isLoading && <p className="px-3 py-6 text-center text-small text-ink-muted">Loading…</p>}
          {isError && <p className="px-3 py-6 text-center text-small text-status-rejected">Could not load notifications.</p>}
          {!isLoading && !isError && data.length === 0 && (
            <div className="flex flex-col items-center gap-2 px-3 py-8 text-center text-small text-ink-muted">
              <Inbox className="h-6 w-6" />
              You’re all caught up.
            </div>
          )}
          <ul className="max-h-80 overflow-y-auto">
            {data.map((n) => (
              <li key={n.id}>
                <Link to={n.link} onClick={close} className={cn('flex gap-3 rounded-md px-3 py-2.5 transition hover:bg-surface-3', !n.read && 'bg-accent-blue/5')}>
                  <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-accent-magenta')} aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-body font-semibold text-ink">{n.title}</span>
                    <span className="block truncate text-small text-ink-secondary">{n.message}</span>
                    <span className="block text-small text-ink-muted">{timeAgo(n.createdAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {unread > 0 && (
            <button type="button" disabled={marking} onClick={() => void markAll()} className="mt-1 flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-small font-semibold text-accent-cyan hover:bg-surface-3 disabled:opacity-50">
              <Check className="h-4 w-4" /> Mark all as read
            </button>
          )}
        </div>
      )}
    </div>
  );
}
