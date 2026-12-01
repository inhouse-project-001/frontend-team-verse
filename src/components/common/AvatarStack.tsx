import { Avatar } from '@/components/ui/Avatar';
import type { PersonSummary } from '@/types/api';

export function AvatarStack({ people, max = 3 }: { people: Pick<PersonSummary, 'id' | 'name' | 'avatarUrl'>[]; max?: number }) {
  return (
    <div className="flex -space-x-2.5" aria-hidden>
      {people.slice(0, max).map((p) => (
        <Avatar key={p.id} name={p.name} src={p.avatarUrl} seed={p.id} size="sm" className="ring-2 ring-surface-2" />
      ))}
    </div>
  );
}
