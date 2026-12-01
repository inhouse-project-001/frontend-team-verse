import { useState } from 'react';
import { BookOpen, Clock, Layers, ShieldCheck, Users } from 'lucide-react';
import { Buddy } from '@/components/common/Mascot';
import { StatCard } from '@/components/common/StatCard';
import { BarList } from '@/components/data-display/BarList';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Panel } from '@/components/ui/Panel';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { firstName, plural, timeAgo } from '@/utils/format';
import { ChangeLeadDialog, CreateTeamDialog, DeleteUserDialog } from '../components/AdminDialogs';
import { AdminTasksPanel } from '../components/AdminTasksPanel';
import type { AdminTaskKey } from '../components/AdminTasksPanel';
import { PendingRequestsPanel } from '../components/PendingRequestsPanel';
import { useGetAdminDashboardQuery } from '../services/adminApi';

const GUARD_RAILS = [
  ['Can’t delete a user who leads a team', 'Assign a new team lead first'],
  ['Can’t delete a department head or a manager with active reports', 'Reassign the head or the reports first'],
  ['A team lead can’t leave their team', 'Change the lead before they can leave'],
  ['No cycles in manager or parent links', 'Master-data saves are validated'],
];

/** Admin landing page. Admins reach the normal member home via "Home" / "Go to user home". */
export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useGetAdminDashboardQuery();
  const [dialog, setDialog] = useState<Exclude<AdminTaskKey, 'master' | 'requests'> | null>(null);

  const scrollToQueue = () => document.getElementById('pending-requests')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const onTask = (k: Exclude<AdminTaskKey, 'master'>) => (k === 'requests' ? scrollToQueue() : setDialog(k));

  if (isLoading) return <PageSkeleton />;
  if (isError || !data || !user) return <ErrorState error={error} onRetry={() => void refetch()} title="Couldn’t load the admin console" />;
  const { stats } = data;

  return (
    <div className="space-y-7">
      <section className="flex flex-col items-start justify-between gap-6 overflow-hidden rounded-xl border border-accent-magenta/50 bg-gradient-to-br from-[#3A1450] to-[#16204F] p-8 shadow-glow-magenta sm:flex-row sm:items-center sm:p-10">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-magenta/50 bg-accent-magenta/15 px-3 py-1 text-label uppercase text-[#FF6FBA]"><ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Admin console</span>
          <h1 className="mt-3 text-h1 text-ink">Hello, {firstName(user.name)}</h1>
          <p className="mt-2.5 text-body text-ink-secondary">{plural(stats.pendingRequests, 'join request')} {stats.pendingRequests === 1 ? 'is' : 'are'} waiting for a decision. Manage master data, teams and leads from here.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={scrollToQueue}>Review requests</Button>
            <Button variant="secondary" onClick={() => setDialog('create-team')}>Create team</Button>
            <ButtonLink to={ROUTES.home} variant="ghost">Go to user home</ButtonLink>
          </div>
        </div>
        <Buddy size={190} className="hidden shrink-0 sm:block" />
      </section>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard tone="cyan" icon={<Clock />} label="Pending requests" value={stats.pendingRequests} caption={stats.oldestPendingAt ? `Oldest: ${timeAgo(stats.oldestPendingAt)}` : 'Nothing waiting'} />
        <StatCard tone="blue" icon={<Layers />} label="Active teams" value={stats.activeTeams} caption={`${stats.archivedTeams} archived`} />
        <StatCard tone="green" icon={<Users />} label="Active users" value={stats.activeUsers} caption={`${stats.inactiveUsers} deactivated`} />
        <StatCard tone="purple" icon={<BookOpen />} label="Learning modules" value={stats.learningModules} caption={`+${stats.modulesAddedThisMonth} this month`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <PendingRequestsPanel requests={data.pendingRequests} />
        <AdminTasksPanel pendingCount={stats.pendingRequests} onTask={onTask} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Join requests by status" subtitle="All time">
          <BarList
            labelWidth="w-24"
            items={[
              { key: 'pending', label: 'Pending', value: data.requestsByStatus.pending, barClass: 'bg-status-pending' },
              { key: 'approved', label: 'Approved', value: data.requestsByStatus.approved, barClass: 'bg-status-approved' },
              { key: 'rejected', label: 'Rejected', value: data.requestsByStatus.rejected, barClass: 'bg-status-rejected' },
              { key: 'cancelled', label: 'Cancelled', value: data.requestsByStatus.cancelled, barClass: 'bg-status-cancelled' },
            ]}
          />
        </Panel>
        <Panel title="Guard-rails the system enforces" subtitle="Blocked actions you may see">
          <ul className="space-y-3.5">
            {GUARD_RAILS.map(([t, d]) => (
              <li key={t} className="flex items-start gap-3">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-status-pending" aria-hidden />
                <span><span className="block text-body font-semibold text-ink">{t}</span><span className="block text-small text-ink-muted">{d}</span></span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <CreateTeamDialog open={dialog === 'create-team'} onClose={() => setDialog(null)} />
      <ChangeLeadDialog open={dialog === 'change-lead'} onClose={() => setDialog(null)} />
      <DeleteUserDialog open={dialog === 'delete-user'} onClose={() => setDialog(null)} />
    </div>
  );
}
