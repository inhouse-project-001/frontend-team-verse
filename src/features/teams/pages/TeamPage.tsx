import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookOpen, Calendar, ChevronRight, Info, Layers, Lock, Users } from 'lucide-react';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { IconTile } from '@/components/common/IconTile';
import { Chip, StatusBadge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { Tabs } from '@/components/ui/Tabs';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useCancelJoinRequestMutation } from '@/features/requests/services/requestsApi';
import { useToast } from '@/hooks/useToast';
import { getApiError } from '@/utils/apiError';
import { formatMonthYear, plural } from '@/utils/format';
import type { TeamSummary } from '@/types/api';
import { JoinRequestModal } from '../components/JoinRequestModal';
import { LeadCard } from '../components/LeadCard';
import { MemberGrid } from '../components/MemberGrid';
import { ModuleCard } from '../components/ModuleCard';
import { ModuleManagerModal } from '../components/ModuleManagerModal';
import { TeamCard } from '../components/TeamCard';
import { useGetTeamQuery, useLeaveTeamMutation, useListTeamsQuery } from '../services/teamsApi';

type Tab = 'overview' | 'members' | 'modules';

export default function TeamPage() {
  const { teamId } = useParams();
  const id = Number(teamId);
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useGetTeamQuery(id, { skip: Number.isNaN(id) });
  const { data: allTeams = [] } = useListTeamsQuery();
  const [tab, setTab] = useState<Tab>('overview');
  const [joinTarget, setJoinTarget] = useState<TeamSummary | null>(null);
  const [manage, setManage] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [leave, { isLoading: leaving }] = useLeaveTeamMutation();
  const [cancel, { isLoading: cancelling }] = useCancelJoinRequestMutation();

  if (isLoading) return <PageSkeleton cards={3} />;
  if (isError || !data) {
    const e = getApiError(error);
    return e.status === 404 || Number.isNaN(id) ? (
      <EmptyState title="Team not found" message="This team does not exist or has been removed." action={<ButtonLink to={ROUTES.teams} size="sm">Browse teams</ButtonLink>} />
    ) : (
      <ErrorState error={error} onRetry={() => void refetch()} title="Couldn’t load this team" />
    );
  }

  const { team, viewer, members, modules } = data;
  const archived = team.status === 'archived';
  const others = allTeams.filter((t) => t.id !== team.id).slice(0, 4);

  const doLeave = async (): Promise<boolean> => {
    try {
      await leave(team.id).unwrap();
      toast.success('You left the team', team.name);
      return true;
    } catch (e) {
      toast.error('Could not leave the team', getApiError(e).message);
      return false;
    } finally {
      setConfirmLeave(false);
    }
  };
  const doCancel = async () => {
    if (!viewer.pendingRequestId) return;
    try {
      await cancel(viewer.pendingRequestId).unwrap();
      toast.success('Request cancelled', team.name);
    } catch (e) {
      toast.error('Could not cancel the request', getApiError(e).message);
    } finally {
      setConfirmCancel(false);
    }
  };

  const showMembers = tab !== 'modules';
  const showModules = tab !== 'members';

  return (
    <div className="space-y-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-small font-semibold">
        <Link to={ROUTES.teams} className="text-ink-muted hover:text-ink">Teams</Link>
        <ChevronRight className="h-3 w-3 text-ink-muted" aria-hidden />
        <span className="text-accent-cyan" aria-current="page">{team.name}</span>
      </nav>

      <header className="relative flex flex-col gap-6 overflow-hidden rounded-xl bg-gradient-to-r from-accent-cyan to-accent-purple p-[1.5px] shadow-glow-cyan">
        <div className="relative flex flex-col items-start gap-6 rounded-[26px] bg-gradient-to-br from-[#10233F] to-[#241447] p-6 sm:p-8 lg:flex-row lg:items-center">
          <div aria-hidden className="pointer-events-none absolute -top-28 right-1/4 h-80 w-80 rounded-full bg-accent-cyan/30 blur-[90px]" />
          <IconTile size="lg" tone="cyan" icon={<Layers />} className="relative" />
          <div className="relative min-w-0 flex-1 space-y-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-h1 text-ink">{team.name}</h1>
              <StatusBadge status={archived ? 'archived' : 'active'} />
              <Chip tone="cyan">{team.domain}</Chip>
            </div>
            <p className="max-w-2xl text-body text-ink-secondary">{team.description}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-small font-semibold text-ink-secondary">
              <li className="flex items-center gap-1.5"><Users className="h-4 w-4" aria-hidden /> {plural(team.memberCount, 'active member')}</li>
              <li className="flex items-center gap-1.5"><BookOpen className="h-4 w-4" aria-hidden /> {plural(team.moduleCount, 'learning module')}</li>
              <li className="flex items-center gap-1.5"><Calendar className="h-4 w-4" aria-hidden /> Created {formatMonthYear(team.createdAt)}</li>
            </ul>
          </div>
          <div className="relative flex w-full flex-col gap-2.5 lg:w-auto lg:items-end">
            {archived ? (
              <Button variant="secondary" disabled>Team unavailable</Button>
            ) : viewer.state === 'none' ? (
              <Button onClick={() => setJoinTarget(team)}>Request to join</Button>
            ) : viewer.state === 'pending' ? (
              <div className="flex flex-wrap gap-2.5">
                <Button variant="secondary" disabled>Request pending</Button>
                <Button variant="ghost" onClick={() => setConfirmCancel(true)}>Cancel request</Button>
              </div>
            ) : viewer.state === 'member' ? (
              <Button variant="danger" onClick={() => setConfirmLeave(true)}>Leave team</Button>
            ) : (
              <Button variant="secondary" disabled>Leave team</Button>
            )}
            <p className="flex items-center gap-1.5 text-small text-ink-muted">
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {archived ? 'This team is archived' : viewer.state === 'none' ? 'Not a member yet · admin approval needed' : viewer.state === 'pending' ? 'Waiting for an admin to decide' : viewer.state === 'member' ? 'You are a member of this team' : 'You lead this team · ask an admin to assign a new lead before leaving'}
            </p>
          </div>
        </div>
      </header>

      <Tabs<Tab> label="Team sections" value={tab} onChange={setTab} items={[{ value: 'overview', label: 'Overview' }, { value: 'members', label: 'Members' }, { value: 'modules', label: 'Learning modules' }]} />

      {tab === 'overview' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="text-h2 text-ink">Team lead</h2>
            <p className="text-small text-ink-muted">Curates modules and guides the team</p>
          </div>
          {data.lead ? <LeadCard detail={data} /> : <EmptyState title="No lead assigned" />}
        </section>
      )}

      {showMembers && (
        <section className="space-y-4" aria-labelledby="members-title">
          <div>
            <h2 id="members-title" className="text-h2 text-ink">Members · {members.length}</h2>
            <p className="text-small text-ink-muted">The footer of each card shows the other teams a person belongs to</p>
          </div>
          {members.length === 0 ? <EmptyState title="No members yet" /> : <MemberGrid members={members} leadId={data.lead?.id ?? null} meId={user?.id ?? 0} />}
        </section>
      )}

      {showModules && (
        <section className="space-y-4" aria-labelledby="modules-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="modules-title" className="text-h2 text-ink">Shared learning modules · {modules.length}</h2>
              {!viewer.canManageModules && (
                <p className="flex items-center gap-1.5 text-small text-ink-muted"><Lock className="h-3.5 w-3.5" aria-hidden /> Read-only for you — only the team lead and admins can add, edit, reorder or remove modules</p>
              )}
            </div>
            {viewer.canManageModules ? (
              <Button variant="secondary" onClick={() => setManage(true)}>Manage modules</Button>
            ) : (
              <Button variant="secondary" disabled>Manage modules</Button>
            )}
          </div>
          {modules.length === 0 ? (
            <EmptyState title="No learning modules yet" message={viewer.canManageModules ? 'Add the first video, article, doc or course.' : 'The team lead has not added any modules yet.'} />
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {modules.map((m) => (
                <li key={m.id}><ModuleCard module={m} /></li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === 'overview' && others.length > 0 && (
        <section className="space-y-4" aria-labelledby="other-title">
          <div>
            <h2 id="other-title" className="text-h2 text-ink">Explore other teams</h2>
            <p className="text-small text-ink-muted">Open a team page for details or send a request to join</p>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((t) => (
              <li key={t.id}><TeamCard team={t} onRequestJoin={setJoinTarget} /></li>
            ))}
          </ul>
        </section>
      )}

      <JoinRequestModal team={joinTarget} open={!!joinTarget} onClose={() => setJoinTarget(null)} />
      {viewer.canManageModules && <ModuleManagerModal teamId={team.id} modules={modules} open={manage} onClose={() => setManage(false)} />}
      <ConfirmDialog open={confirmLeave} danger loading={leaving} title="Leave this team?" message={<>You’ll be removed from <strong className="text-ink">{team.name}</strong>. You can ask to join again later.</>} confirmLabel="Leave team" onCancel={() => setConfirmLeave(false)} onConfirm={() => void doLeave().then((left) => left && navigate(ROUTES.teams))} />
      <ConfirmDialog open={confirmCancel} danger loading={cancelling} title="Cancel your request?" message={<>Your request to join <strong className="text-ink">{team.name}</strong> will be withdrawn.</>} confirmLabel="Cancel request" cancelLabel="Keep it" onCancel={() => setConfirmCancel(false)} onConfirm={() => void doCancel()} />
    </div>
  );
}
