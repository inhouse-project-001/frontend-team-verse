import { Link } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Panel } from '@/components/ui/Panel';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/utils/cn';
import type { PersonSummary } from '@/types/api';

export function ReportingLinePanel({ line, meId }: { line: PersonSummary[]; meId: number }) {
  return (
    <Panel title="My reporting line" subtitle="Who you report to">
      {line.length === 0 ? (
        <EmptyState title="No reporting line" message="Your manager has not been assigned yet." />
      ) : (
        <ol>
          {line.map((p, i) => {
            const me = p.id === meId;
            return (
              <li key={p.id}>
                <Link to={me ? ROUTES.profile : ROUTES.profileOf(p.id)} className={cn('flex items-center gap-3.5 rounded-md border p-2.5 transition hover:bg-surface-2', me ? 'border-accent-cyan/50 bg-accent-cyan/10' : 'border-transparent')}>
                  <Avatar name={p.name} src={p.avatarUrl} seed={p.id} />
                  <span className="min-w-0">
                    <span className="block truncate text-body font-semibold text-ink">{p.name}</span>
                    <span className={cn('block truncate text-small', me ? 'text-accent-cyan' : 'text-ink-secondary')}>
                      {p.designationTitle}
                      {me && ' · You'}
                    </span>
                  </span>
                </Link>
                {i < line.length - 1 && <span aria-hidden className="ml-[35px] block h-[22px] w-0.5 bg-gradient-to-b from-accent-blue to-accent-purple" />}
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}
