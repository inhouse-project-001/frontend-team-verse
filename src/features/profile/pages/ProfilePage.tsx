import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Activity, Briefcase, Building2, Hash, Layers, Lock, Mail, Network, Pencil, Shield, User as UserIcon, Users } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Chip, StatusBadge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Panel } from '@/components/ui/Panel';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { IconTile, toneAt } from '@/components/common/IconTile';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { getApiError } from '@/utils/apiError';
import { EditProfileModal } from '../components/EditProfileModal';
import { InfoRow } from '../components/InfoRow';
import { useGetProfileQuery } from '../services/profileApi';

/** Own profile (/profile) or a colleague's (/profile/:userId, read-only). */
export default function ProfilePage() {
  const { user } = useAuth();
  const { userId } = useParams();
  const [params, setParams] = useSearchParams();
  const id = userId ? Number(userId) : (user?.id ?? 0);
  const { data: p, isLoading, isError, error, refetch } = useGetProfileQuery(id, { skip: !id || Number.isNaN(id) });

  if (isLoading) return <PageSkeleton cards={3} />;
  if (isError || !p) {
    const e = getApiError(error);
    return e.status === 404 ? (
      <EmptyState title="Employee not found" message="This person does not exist or has been removed." action={<ButtonLink to={ROUTES.hierarchy} size="sm">Open hierarchy</ButtonLink>} />
    ) : (
      <ErrorState error={error} onRetry={() => void refetch()} title="Couldn’t load this profile" />
    );
  }

  const editing = p.isSelf && params.get('edit') === '1';
  const setEditing = (on: boolean) => {
    const next = new URLSearchParams(params);
    if (on) next.set('edit', '1');
    else next.delete('edit');
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-6">
      <header className="overflow-hidden rounded-xl border border-line bg-surface shadow-card">
        <div className="relative h-[150px] overflow-hidden bg-gradient-to-br from-accent-blue to-accent-magenta">
          <div aria-hidden className="absolute -top-16 right-1/4 h-72 w-72 rounded-full bg-accent-cyan/50 blur-[90px]" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-full bg-gradient-to-b from-transparent to-surface/90" />
          {p.isSelf && (
            <span className="absolute right-6 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-base/50 px-3 py-1.5 text-small text-ink-secondary">
              <Lock className="h-3.5 w-3.5" aria-hidden /> Only About me &amp; Skills are editable by you
            </span>
          )}
        </div>
        <div className="relative flex flex-col gap-5 px-6 pb-7 pt-5 sm:px-8 md:flex-row md:items-start md:justify-between md:pl-[190px]">
          <div className="absolute -top-14 left-6 rounded-full bg-surface p-2 sm:left-8">
            <Avatar name={p.name} src={p.avatarUrl} seed={p.id} size="xl" />
          </div>
          <div className="mt-20 md:mt-0">
            <h1 className="text-h1 text-ink">{p.name}</h1>
            <p className="mt-1 text-body text-ink-secondary">{p.designationTitle} · {p.departmentName}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={p.status} />
              <Chip tone="cyan">{p.employeeId}</Chip>
              <Chip tone="purple">{p.role === 'admin' ? 'Admin' : 'Member'}</Chip>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {p.isSelf && <Button leftIcon={<Pencil className="h-4 w-4" />} onClick={() => setEditing(true)}>Edit About me &amp; Skills</Button>}
            <ButtonLink to={`${ROUTES.hierarchy}?focus=${p.id}`} variant="secondary" leftIcon={<Network className="h-4 w-4" />}>View in hierarchy</ButtonLink>
            {!p.isSelf && (
              <a href={`mailto:${p.email}`} className="inline-flex items-center gap-2 rounded-md border border-line-strong bg-surface-2 px-5 py-3 text-body font-semibold text-ink transition hover:border-accent-cyan">
                <Mail className="h-4 w-4" aria-hidden /> Email
              </a>
            )}
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div className="space-y-6">
          <Panel title="About me" subtitle="Written by the employee · visible to all colleagues" action={p.isSelf ? <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>Edit</Button> : undefined}>
            {p.aboutMe.trim() ? <p className="whitespace-pre-line text-body text-ink-secondary">{p.aboutMe}</p> : <EmptyState title="Nothing here yet" message={p.isSelf ? 'Tell colleagues a little about yourself.' : 'This person has not written an About me yet.'} />}
          </Panel>
          <Panel title="Skills" subtitle="Shown as chips on team pages" action={p.isSelf ? <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>Edit</Button> : undefined}>
            {p.skills.length ? (
              <div className="flex flex-wrap gap-2.5">
                {p.skills.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            ) : (
              <EmptyState title="No skills listed" />
            )}
          </Panel>
          <Panel title="Teams" subtitle="Active memberships">
            {p.teams.length === 0 ? (
              <EmptyState title="Not in any team" />
            ) : (
              <ul className="space-y-3">
                {p.teams.map((t, i) => (
                  <li key={t.id}>
                    <Link to={ROUTES.team(t.id)} className="flex items-center gap-3.5 rounded-lg border border-line bg-surface-2 p-3 transition hover:border-line-strong">
                      <IconTile size="sm" tone={toneAt(i)} icon={<Users />} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body font-semibold text-ink">{t.name}</span>
                        <span className="text-small text-ink-muted">{t.isLead ? 'Team lead' : 'Member'}</span>
                      </span>
                      <StatusBadge status="active" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Personal information" subtitle="Managed by admins">
            <div className="space-y-4">
              <InfoRow icon={<UserIcon />} label="Full name" value={p.name} />
              <InfoRow icon={<Mail />} label="Work email" value={p.email} tone="text-accent-blue bg-accent-blue/10" />
              <InfoRow icon={<Hash />} label="Employee ID" value={p.employeeId} tone="text-[#B393FF] bg-accent-purple/10" />
            </div>
          </Panel>
          <Panel title="Professional information" subtitle="From designation & department records">
            <div className="space-y-4">
              <InfoRow icon={<Briefcase />} label="Designation" value={p.designationTitle} tone="text-[#FF6FBA] bg-accent-magenta/10" />
              <InfoRow icon={<Layers />} label="Job family · Level" value={`${p.jobFamily} · ${p.level}`} tone="text-accent-green bg-accent-green/10" />
              <InfoRow icon={<Building2 />} label="Department" value={p.departmentName} />
              {p.departmentPath.length > 1 && <InfoRow icon={<Network />} label="Division" value={p.departmentPath[0]} tone="text-accent-blue bg-accent-blue/10" />}
              <InfoRow icon={<Shield />} label="Access role" value={p.role === 'admin' ? 'Admin' : 'Member'} tone="text-[#B393FF] bg-accent-purple/10" />
              <InfoRow icon={<Activity />} label="Account status" value={p.status === 'active' ? 'Active' : 'Inactive'} tone="text-accent-green bg-accent-green/10" />
            </div>
          </Panel>
          <section className="rounded-xl border border-accent-purple/60 bg-surface-2 p-6 shadow-glow-purple">
            <p className="text-label uppercase text-[#B393FF]">Reports to</p>
            {p.manager ? (
              <>
                <div className="mt-4 flex items-center gap-3.5">
                  <Avatar name={p.manager.name} src={p.manager.avatarUrl} seed={p.manager.id} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate text-h3 text-ink">{p.manager.name}</p>
                    <p className="text-small text-ink-secondary">{p.manager.designationTitle} · {p.manager.level}</p>
                  </div>
                </div>
                <ButtonLink to={ROUTES.profileOf(p.manager.id)} variant="secondary" fullWidth className="mt-4">View manager profile</ButtonLink>
              </>
            ) : (
              <p className="mt-3 text-body text-ink-secondary">No manager – this person is at the top of the reporting line.</p>
            )}
          </section>
        </div>
      </div>

      {p.isSelf && <EditProfileModal open={editing} onClose={() => setEditing(false)} profile={p} />}
    </div>
  );
}
