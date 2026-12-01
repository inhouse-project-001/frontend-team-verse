import { ChevronDown, ChevronUp } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/utils/cn';
import type { PersonSummary } from '@/types/api';

export interface PersonNodeCardProps {
  person: PersonSummary;
  selected: boolean;
  dimmed: boolean;
  isMe: boolean;
  childCount: number;
  collapsed: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onToggle: () => void;
}

export function PersonNodeCard({ person, selected, dimmed, isMe, childCount, collapsed, onSelect, onOpen, onToggle }: PersonNodeCardProps) {
  return (
    <div className={cn('relative h-full transition-opacity', dimmed && 'opacity-35')}>
      <button
        type="button"
        onClick={onSelect}
        onDoubleClick={onOpen}
        aria-pressed={selected}
        aria-label={`${person.name}, ${person.designationTitle}${isMe ? ' (you)' : ''}`}
        className={cn(
          'flex h-full w-full items-center gap-3 rounded-lg border px-3.5 text-left shadow-card transition',
          selected ? 'border-accent-cyan bg-surface-3 shadow-glow-cyan' : 'border-line-strong bg-surface hover:border-accent-cyan/50',
          person.status === 'inactive' && 'border-dashed',
        )}
      >
        <Avatar name={person.name} src={person.avatarUrl} seed={person.id} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body font-semibold text-ink">{person.name}</span>
          <span className="block truncate text-small text-ink-secondary">{person.designationTitle}</span>
        </span>
      </button>
      {childCount > 0 && (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={!collapsed}
          aria-label={`${collapsed ? 'Expand' : 'Collapse'} ${person.name}’s ${childCount} direct reports`}
          className="absolute -bottom-3 left-1/2 z-10 flex h-6 -translate-x-1/2 items-center gap-1 rounded-full border border-accent-cyan bg-surface-3 px-2 text-small font-semibold text-accent-cyan"
        >
          {collapsed ? `+${childCount}` : childCount}
          {collapsed ? <ChevronDown className="h-3 w-3" strokeWidth={2.6} /> : <ChevronUp className="h-3 w-3" strokeWidth={2.6} />}
        </button>
      )}
    </div>
  );
}
