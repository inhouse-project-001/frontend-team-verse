import { Link } from 'react-router-dom';
import { Network, Pencil, Search, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconTile, TONE_STYLE } from '@/components/common/IconTile';
import type { Tone } from '@/components/common/IconTile';
import { Panel } from '@/components/ui/Panel';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/utils/cn';

interface Action {
  label: string;
  to: string;
  state?: unknown;
  icon: ReactNode;
  tone: Tone;
}

const ACTIONS: Action[] = [
  { label: 'Search directory', to: ROUTES.hierarchy, state: { focusSearch: true }, icon: <Search />, tone: 'blue' },
  { label: 'Browse teams', to: ROUTES.teams, icon: <Users />, tone: 'purple' },
  { label: 'Edit About me', to: `${ROUTES.profile}?edit=1`, icon: <Pencil />, tone: 'magenta' },
  { label: 'Org hierarchy', to: ROUTES.hierarchy, icon: <Network />, tone: 'cyan' },
];

export function QuickActionsPanel() {
  return (
    <Panel title="Quick actions" subtitle="Jump straight in">
      <div className="grid grid-cols-2 gap-3">
        {ACTIONS.map((a) => (
          <Link key={a.label} to={a.to} state={a.state} className={cn('flex flex-col gap-3 rounded-lg border p-4 transition hover:brightness-125', TONE_STYLE[a.tone].border, TONE_STYLE[a.tone].soft)}>
            <IconTile icon={a.icon} tone={a.tone} size="sm" />
            <span className="text-body font-semibold text-ink">{a.label}</span>
          </Link>
        ))}
      </div>
    </Panel>
  );
}
