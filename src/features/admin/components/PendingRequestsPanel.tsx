import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Panel } from '@/components/ui/Panel';
import { ROUTES } from '@/constants/routes';
import { useDecideJoinRequestMutation } from '@/features/requests/services/requestsApi';
import { useToast } from '@/hooks/useToast';
import type { JoinRequestView } from '@/types/api';
import { getApiError } from '@/utils/apiError';
import { timeAgo } from '@/utils/format';
import { RejectDialog } from './AdminDialogs';

/** Admin approval queue: Approve (one transaction) or Reject (reason required). */
export function PendingRequestsPanel({ requests }: { requests: JoinRequestView[] }) {
  const toast = useToast();
  const [decide] = useDecideJoinRequestMutation();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [rejecting, setRejecting] = useState<JoinRequestView | null>(null);

  const run = async (r: JoinRequestView, decision: 'approve' | 'reject', reason?: string) => {
    setBusyId(r.id);
    try {
      await decide({ id: r.id, decision, reason }).unwrap();
      toast.success(decision === 'approve' ? 'Request approved' : 'Request rejected', decision === 'approve' ? `${r.user.name} is now a member of ${r.team.name}.` : `${r.user.name} → ${r.team.name}`);
      setRejecting(null);
    } catch (e) {
      toast.error('Could not save the decision', getApiError(e).message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Panel id="pending-requests" title="Pending join requests" subtitle="Approving adds the member and records the decision in one transaction">
      {requests.length === 0 ? (
        <EmptyState icon={<CheckCheck className="h-6 w-6 text-accent-green" />} title="All caught up" message="There are no join requests waiting for a decision." />
      ) : (
        <ul className="space-y-3">
          {requests.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 rounded-lg border border-line bg-surface-2 p-4 sm:flex-row sm:items-center">
              <Avatar name={r.user.name} src={r.user.avatarUrl} seed={r.user.id} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 text-body">
                  <Link to={ROUTES.profileOf(r.user.id)} className="font-semibold text-ink hover:text-accent-cyan">{r.user.name}</Link>
                  <span className="text-small text-ink-muted">wants to join</span>
                  <Link to={ROUTES.team(r.team.id)} className="text-small font-semibold text-accent-cyan hover:underline">{r.team.name}</Link>
                </p>
                <p className="line-clamp-2 text-small text-ink-secondary">“{r.message}”</p>
              </div>
              <span className="text-small text-ink-muted">{timeAgo(r.createdAt)}</span>
              <StatusBadge status="pending" />
              <div className="flex gap-2">
                <Button variant="danger" size="sm" disabled={busyId === r.id} onClick={() => setRejecting(r)}>Reject</Button>
                <Button size="sm" loading={busyId === r.id} onClick={() => void run(r, 'approve')}>Approve</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <RejectDialog open={!!rejecting} onClose={() => setRejecting(null)} who={rejecting?.user.name ?? ''} loading={busyId === rejecting?.id} onConfirm={(reason) => rejecting && void run(rejecting, 'reject', reason)} />
    </Panel>
  );
}
