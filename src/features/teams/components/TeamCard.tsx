import { Link } from 'react-router-dom';
import { AvatarStack } from '@/components/common/AvatarStack';
import { toneAt, TONE_STYLE } from '@/components/common/IconTile';
import { StatusBadge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/utils/cn';
import type { TeamSummary } from '@/types/api';

/** Team tile used in browse / explore grids. The action reflects the viewer's relationship to the team. */
export function TeamCard({ team, onRequestJoin }: { team: TeamSummary; onRequestJoin: (t: TeamSummary) => void }) {
  const archived = team.status === 'archived';
  const tone = TONE_STYLE[toneAt(team.id)];
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-card">
      <div className={cn('flex h-[72px] items-start justify-between gap-2 p-4', archived ? 'bg-surface-3' : `bg-gradient-to-br ${tone.gradient}`)}>
        <span className="rounded-full bg-base/40 px-2.5 py-1 text-small font-semibold text-white">{team.domain}</span>
        {archived && <StatusBadge status="archived" />}
        {!archived && team.viewerState === 'pending' && <StatusBadge status="pending" />}
        {!archived && (team.viewerState === 'member' || team.viewerState === 'lead') && <StatusBadge status="active" label={team.viewerState === 'lead' ? 'You lead' : 'Member'} />}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-h3 text-ink">
          <Link to={ROUTES.team(team.id)} className="hover:text-accent-cyan">{team.name}</Link>
        </h3>
        <p className="line-clamp-3 flex-1 text-small text-ink-secondary">{team.description}</p>
        <div className="flex items-center gap-2.5">
          <AvatarStack people={team.previewMembers} />
          <span className="text-small text-ink-muted">{team.memberCount} {team.memberCount === 1 ? 'member' : 'members'}</span>
        </div>
        {archived ? (
          <Button variant="secondary" fullWidth disabled>Team unavailable</Button>
        ) : team.viewerState === 'pending' ? (
          <Button variant="secondary" fullWidth disabled>Request pending</Button>
        ) : team.viewerState === 'member' || team.viewerState === 'lead' ? (
          <ButtonLink to={ROUTES.team(team.id)} variant="secondary" fullWidth>Open team</ButtonLink>
        ) : (
          <Button fullWidth onClick={() => onRequestJoin(team)}>Request to join</Button>
        )}
      </div>
    </article>
  );
}
