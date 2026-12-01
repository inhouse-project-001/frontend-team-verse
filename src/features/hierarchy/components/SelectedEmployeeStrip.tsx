import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Badge';
import type { PersonSummary } from '@/types/api';

export function SelectedEmployeeStrip({ person, managerName, isMe, onOpenProfile, onFilterDepartment }: { person: PersonSummary; managerName: string | null; isMe: boolean; onOpenProfile: () => void; onFilterDepartment: () => void }) {
  return (
    <div className="flex flex-col gap-4 border-t border-accent-cyan/30 bg-accent-cyan/[0.06] px-6 py-4 sm:flex-row sm:items-center" aria-live="polite">
      <Avatar name={person.name} src={person.avatarUrl} seed={person.id} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <p className="text-h3 text-ink">{person.name}</p>
          {isMe && <Chip tone="cyan">You</Chip>}
          {person.status === 'inactive' && <Chip tone="magenta">Inactive</Chip>}
        </div>
        <p className="text-small text-ink-secondary">
          {person.designationTitle} · {person.departmentName}
          {managerName ? ` · reports to ${managerName}` : ' · top of the reporting line'}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button onClick={onOpenProfile}>Open profile</Button>
        <Button variant="secondary" onClick={onFilterDepartment}>Highlight {person.departmentName}</Button>
      </div>
    </div>
  );
}
