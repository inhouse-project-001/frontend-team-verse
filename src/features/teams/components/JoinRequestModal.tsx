import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { Layers, ShieldCheck } from 'lucide-react';
import { Buddy } from '@/components/common/Mascot';
import { StatusBadge } from '@/components/ui/Badge';
import type { BadgeStatus } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { TextArea } from '@/components/forms/TextArea';
import { ROUTES } from '@/constants/routes';
import { useCancelJoinRequestMutation, useCreateJoinRequestMutation } from '@/features/requests/services/requestsApi';
import { useToast } from '@/hooks/useToast';
import type { TeamSummary } from '@/types/api';
import { getApiError } from '@/utils/apiError';
import { MESSAGE_MAX, joinRequestSchema } from '../schemas/teamSchemas';
import type { JoinRequestFormValues } from '../schemas/teamSchemas';

type Outcome =
  | { kind: 'form' }
  | { kind: 'success'; requestId: number }
  | { kind: 'rejected'; code: 'ALREADY_MEMBER' | 'REQUEST_PENDING' | 'TEAM_UNAVAILABLE' };

const REJECTIONS: Record<'ALREADY_MEMBER' | 'REQUEST_PENDING' | 'TEAM_UNAVAILABLE', { title: string; message: (team: string) => string; badge: BadgeStatus }> = {
  ALREADY_MEMBER: { title: 'You’re already a member', message: (t) => `You’re an active member of ${t}, so there’s nothing to request.`, badge: 'active' },
  REQUEST_PENDING: { title: 'Request already pending', message: () => 'You already have a request waiting for review. You can’t send a second one — you can cancel it from your dashboard.', badge: 'pending' },
  TEAM_UNAVAILABLE: { title: 'This team isn’t accepting requests', message: () => 'The team has been archived or removed, so it can’t take new members right now.', badge: 'archived' },
};
const isRejection = (c: string): c is keyof typeof REJECTIONS => c in REJECTIONS;

/** Request-to-join dialog: form → loading → success, or one of the three flow-chart rejections. */
export function JoinRequestModal({ team, open, onClose }: { team: TeamSummary | null; open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [outcome, setOutcome] = useState<Outcome>({ kind: 'form' });
  const [formError, setFormError] = useState<string | null>(null);
  const [createRequest, { isLoading }] = useCreateJoinRequestMutation();
  const [cancelRequest, { isLoading: cancelling }] = useCancelJoinRequestMutation();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors },
  } = useForm<JoinRequestFormValues>({ resolver: zodResolver(joinRequestSchema), defaultValues: { message: '' } });

  useEffect(() => {
    if (open) {
      setOutcome({ kind: 'form' });
      setFormError(null);
      reset({ message: '' });
    }
  }, [open, reset, team?.id]);

  if (!team) return null;
  const message = watch('message') ?? '';

  const onSubmit = async (values: JoinRequestFormValues) => {
    setFormError(null);
    try {
      const res = await createRequest({ teamId: team.id, message: values.message }).unwrap();
      setOutcome({ kind: 'success', requestId: res.id });
    } catch (err) {
      const e = getApiError(err);
      if (isRejection(e.code)) setOutcome({ kind: 'rejected', code: e.code });
      else if (e.details?.message) setError('message', { message: e.details.message });
      else setFormError(e.message);
    }
  };

  const onCancelRequest = async () => {
    if (outcome.kind !== 'success') return;
    try {
      await cancelRequest(outcome.requestId).unwrap();
      toast.success('Request cancelled', team.name);
      onClose();
    } catch (err) {
      toast.error('Could not cancel the request', getApiError(err).message);
    }
  };

  const go = (to: string) => {
    onClose();
    navigate(to);
  };

  return (
    <Modal open={open} onClose={onClose} label={`Request to join ${team.name}`}>
      {outcome.kind === 'form' && (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          <div className="flex items-center gap-3.5 pr-10">
            <Buddy size={76} />
            <div>
              <p className="text-label uppercase text-accent-cyan">Join request</p>
              <h2 className="text-h2 text-ink">Request to join this team</h2>
              <p className="text-small text-ink-secondary">Send a short note — an admin will review it.</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-lg border border-line bg-surface-2 p-4">
            <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-md bg-grad-aurora text-ink-onAccent"><Layers className="h-6 w-6" aria-hidden /></span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-h3 text-ink">{team.name}</p>
              <p className="text-small text-ink-secondary">{team.domain} · {team.memberCount} members{team.lead ? ` · Lead: ${team.lead.name}` : ''}</p>
            </div>
            <StatusBadge status={team.status === 'active' ? 'active' : 'archived'} />
          </div>
          <div className="flex items-start gap-3 rounded-md border border-accent-cyan/40 bg-accent-cyan/[0.08] px-3.5 py-3 text-small text-ink">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent-cyan" aria-hidden />
            Every request is approved by an admin — not the team lead. You’ll see the result on your dashboard, and you can cancel while it’s pending.
          </div>
          {formError && <p role="alert" className="rounded-md border border-status-rejected/50 bg-status-rejected/10 px-3.5 py-2.5 text-small text-status-rejected">{formError}</p>}
          <TextArea label="Why would you like to join?" placeholder="Write a short note…" rows={4} counter={{ value: message.length, max: MESSAGE_MAX }} error={errors.message?.message} {...register('message')} />
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={onClose} disabled={isLoading}>Cancel</Button>
            <Button type="submit" loading={isLoading}>{isLoading ? 'Sending…' : 'Submit request'}</Button>
          </div>
        </form>
      )}

      {outcome.kind === 'success' && (
        <div className="flex flex-col items-center gap-3.5 pt-2 text-center">
          <Buddy mood="celebrate" size={170} />
          <h2 className="text-h1 text-ink">Request sent!</h2>
          <p className="text-body text-ink-secondary">Your request to join {team.name} is waiting for admin review. We’ll let you know as soon as it’s decided.</p>
          <div className="flex items-center gap-3 rounded-lg border border-line bg-surface-2 px-4 py-3">
            <StatusBadge status="pending" />
            <span className="text-small text-ink-secondary">Submitted just now · Request #JR-{outcome.requestId}</span>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="secondary" onClick={() => void onCancelRequest()} loading={cancelling}>Cancel request</Button>
            <Button onClick={onClose}>Done</Button>
          </div>
          <p className="text-small text-ink-muted">You can cancel while the request is still pending.</p>
        </div>
      )}

      {outcome.kind === 'rejected' && (
        <div className="flex flex-col items-center gap-3.5 pt-2 text-center" role="alert">
          <Buddy mood="oops" size={130} />
          <h2 className="text-h2 text-ink">{REJECTIONS[outcome.code].title}</h2>
          <p className="text-body text-ink-secondary">{REJECTIONS[outcome.code].message(team.name)}</p>
          <StatusBadge status={REJECTIONS[outcome.code].badge} />
          <div className="flex flex-wrap justify-center gap-3">
            {outcome.code === 'ALREADY_MEMBER' && <Button onClick={() => go(ROUTES.team(team.id))}>Open team page</Button>}
            {outcome.code === 'REQUEST_PENDING' && (
              <>
                <Button variant="secondary" onClick={() => go(ROUTES.home)}>View my requests</Button>
                <Button onClick={onClose}>Close</Button>
              </>
            )}
            {outcome.code === 'TEAM_UNAVAILABLE' && (
              <>
                <Button variant="secondary" onClick={onClose}>Close</Button>
                <Button onClick={() => go(ROUTES.teams)}>Browse other teams</Button>
              </>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
