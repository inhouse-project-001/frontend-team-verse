import { Panel } from '@/components/ui/Panel';
import { Chip } from '@/components/ui/Badge';
import { Donut } from '@/components/data-display/Donut';
import { cn } from '@/utils/cn';
import type { DashboardData } from '@/types/api';

export function ProfileStrengthPanel({ strength }: { strength: DashboardData['profileStrength'] }) {
  return (
    <Panel title="Profile strength" subtitle="Complete profiles are easier to find">
      <div className="flex items-center gap-6">
        <Donut percent={strength.percent} />
        <ul className="space-y-2.5">
          {strength.checklist.map((c) => (
            <li key={c.label} className={cn('flex items-center gap-2 text-small', c.done ? 'text-ink-secondary' : 'text-ink-muted')}>
              <span className={cn('h-2.5 w-2.5 rounded-full', c.done ? 'bg-accent-green' : 'bg-ink-muted/40')} aria-hidden />
              {c.label}
              <span className="sr-only">{c.done ? '(done)' : '(to do)'}</span>
            </li>
          ))}
        </ul>
      </div>
      {strength.skills.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {strength.skills.map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </div>
      )}
    </Panel>
  );
}
