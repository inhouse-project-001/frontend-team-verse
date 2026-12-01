import { ChevronDown, ChevronUp } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Chip } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';
import { plural } from '@/utils/format';
import type { DepartmentNodeDto } from '@/types/api';

export function DepartmentNodeCard({ dept, dimmed, childCount, collapsed, onToggle, onOpenHead }: { dept: DepartmentNodeDto; dimmed: boolean; childCount: number; collapsed: boolean; onToggle: () => void; onOpenHead: () => void }) {
  const isDivision = dept.type === 'division';
  return (
    <div className={cn('relative h-full transition-opacity', dimmed && 'opacity-35')}>
      <div className={cn('flex h-full flex-col gap-2 rounded-lg border bg-surface-2 p-3.5', isDivision ? 'border-accent-purple/55 shadow-glow-purple' : 'border-accent-cyan/55 shadow-card', dept.status === 'inactive' && 'border-dashed opacity-70')}>
        <div className="flex items-center justify-between">
          <Chip tone={isDivision ? 'purple' : 'cyan'}>{isDivision ? 'Division' : 'Department'}</Chip>
          <span className="text-small text-ink-muted">{plural(dept.headcount, 'person', 'people')}</span>
        </div>
        <p className="truncate text-body font-semibold text-ink" title={dept.name}>{dept.name}</p>
        {dept.head ? (
          <button type="button" onClick={onOpenHead} className="flex items-center gap-2 rounded-md text-left hover:bg-white/5" aria-label={`Open profile of ${dept.head.name}, head of ${dept.name}`}>
            <Avatar name={dept.head.name} src={dept.head.avatarUrl} seed={dept.head.id} size="sm" />
            <span className="min-w-0">
              <span className="block text-label uppercase text-ink-muted">Head</span>
              <span className="block truncate text-small font-semibold text-ink">{dept.head.name}</span>
            </span>
          </button>
        ) : (
          <p className="text-small text-ink-muted">No head assigned</p>
        )}
      </div>
      {childCount > 0 && (
        <button type="button" onClick={onToggle} aria-expanded={!collapsed} aria-label={`${collapsed ? 'Expand' : 'Collapse'} ${dept.name} (${childCount})`} className="absolute -bottom-3 left-1/2 z-10 flex h-6 -translate-x-1/2 items-center gap-1 rounded-full border border-accent-cyan bg-surface-3 px-2 text-small font-semibold text-accent-cyan">
          {collapsed ? `+${childCount}` : childCount}
          {collapsed ? <ChevronDown className="h-3 w-3" strokeWidth={2.6} /> : <ChevronUp className="h-3 w-3" strokeWidth={2.6} />}
        </button>
      )}
    </div>
  );
}
