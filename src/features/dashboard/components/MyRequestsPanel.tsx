import { useState } from 'react';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { StatusBadge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Panel } from '@/components/ui/Panel';
import { ROUTES } from '@/constants/routes';
import { useCancelJoinRequestMutation } from '@/features/requests/services/requestsApi';
import { useToast } from '@/hooks/useToast';
import type { JoinRequestView } from '@/types/api';
import { getApiError } from '@/utils/apiError';
import { formatDate, timeAgo } from '@/utils/format';

const describe = (r: JoinRequestView): string => {
  switch (r.status) {
    case 'pending':
      return `Sent ${timeAgo(r.createdAt)} · Waiting for admin review`;
    case 'approved':
      return `Decided ${formatDate(r.decidedAt)} · Welcome aboard!`;
    case 'rejected':
      return `Decided ${formatDate(r.decidedAt)} · ${r.reason ? `Reason: ${r.reason}` : 'No reason given'}`;
    default:
      return `Cancelled · ${formatDate(r.createdAt)}`;
  }
};

export function MyRequestsPanel({ requests }: { requests: JoinRequestView[] }) {
  const toast = useToast();
  const [toCancel, setToCancel] = useState<JoinRequestView | null>(null);
  const [cancel, { isLoading }] = useCancelJoinRequestMutation();

  const confirm = async () => {
    if (!toCancel) return;
    try {
      await cancel(toCancel.id).unwrap();
      toast.success('Request cancelled', toCancel.team.name);
    } catch (e) {
      toast.error('Could not cancel the request', getApiError(e).message);
    } finally {
      setToCancel(null);
    }
  };

  return (
    <Panel title="My join requests" subtitle="Status of requests you sent">
      {requests.length === 0 ? (
        <EmptyState title="No requests yet" message="When you ask to join a team it shows up here." action={<ButtonLink to={ROUTES.teams} size="sm">Browse teams</ButtonLink>} />
      ) : (
        <ul className="space-y-3">
          {requests.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3.5 rounded-lg border border-line bg-surface-2 px-4 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-body font-semibold text-ink">{r.team.name}</p>
                <p className="text-small text-ink-muted">{describe(r)}</p>
              </div>
              <StatusBadge status={r.status} />
              {r.status === 'pending' && (
                <Button variant="ghost" size="sm" onClick={() => setToCancel(r)}>
                  Cancel request
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog open={!!toCancel} title="Cancel this request?" message={<>Your request to join <strong className="text-ink">{toCancel?.team.name}</strong> will be withdrawn. You can send a new one later.</>} confirmLabel="Cancel request" cancelLabel="Keep it" danger loading={isLoading} onConfirm={() => void confirm()} onCancel={() => setToCancel(null)} />
    </Panel>
  );
}
