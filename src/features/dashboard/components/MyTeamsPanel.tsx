import { Link } from 'react-router-dom';
import { ChevronRight, Users } from 'lucide-react';
import { AvatarStack } from '@/components/common/AvatarStack';
import { IconTile, toneAt } from '@/components/common/IconTile';
import { StatusBadge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Panel } from '@/components/ui/Panel';
import { ROUTES } from '@/constants/routes';
import type { DashboardData } from '@/types/api';
import { formatMonthYear } from '@/utils/format';

export function MyTeamsPanel({ teams }: { teams: DashboardData['myTeams'] }) {
  return (
    <Panel title="My teams" subtitle="Teams you belong to">
      {teams.length === 0 ? (
        <EmptyState title="You’re not in a team yet" message="Browse teams and send a request to join." action={<ButtonLink to={ROUTES.teams} size="sm">Browse teams</ButtonLink>} />
      ) : (
        <ul className="space-y-3">
          {teams.map((t, i) => (
            <li key={t.id}>
              <Link to={ROUTES.team(t.id)} className="flex items-center gap-3.5 rounded-lg border border-line bg-surface-2 p-3.5 transition hover:border-line-strong">
                <IconTile tone={toneAt(i)} icon={<Users />} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body font-semibold text-ink">{t.name}</span>
                  <span className="block text-small text-ink-muted">{t.isLead ? 'Team lead' : 'Member'} · since {formatMonthYear(t.joinedAt)}</span>
                </span>
                <span className="hidden items-center gap-3 sm:flex">
                  <AvatarStack people={t.previewMembers} />
                  <span className="text-small text-ink-secondary">{t.memberCount} members</span>
                </span>
                <StatusBadge status="active" />
                <ChevronRight className="h-[18px] w-[18px] text-ink-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
