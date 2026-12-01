import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Chip } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/data-display/Pagination';
import { FilterSelect } from '@/components/forms/FilterSelect';
import { SearchInput } from '@/components/forms/SearchInput';
import { ROUTES } from '@/constants/routes';
import { usePagination } from '@/hooks/usePagination';
import type { TeamMember } from '@/types/api';

const PAGE_SIZE = 8;

function MemberCard({ m, isLead, isMe }: { m: TeamMember; isLead: boolean; isMe: boolean }) {
  return (
    <Link to={isMe ? ROUTES.profile : ROUTES.profileOf(m.id)} className="flex h-full flex-col gap-4 rounded-xl border border-line bg-surface p-5 shadow-card transition hover:border-accent-cyan hover:shadow-glow-cyan">
      <div className="flex items-center gap-3.5">
        <Avatar name={m.name} src={m.avatarUrl} seed={m.id} />
        <div className="min-w-0">
          <p className="truncate text-h3 text-ink">{m.name}{isMe && <span className="ml-2 text-small text-accent-cyan">(you)</span>}</p>
          <p className="truncate text-small text-ink-secondary">{m.designationTitle}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-wrap content-start gap-2">
        {isLead && <Chip tone="magenta">Team lead</Chip>}
        {m.skills.slice(0, 3).map((s) => (
          <Chip key={s}>{s}</Chip>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-line pt-3 text-small">
        <span className="flex min-w-0 items-center gap-1.5 text-ink-muted" title={m.otherTeams.join(', ')}>
          <span className="h-2 w-2 shrink-0 rounded-full bg-accent-green" aria-hidden />
          <span className="truncate">{m.otherTeams.length ? `Also in ${m.otherTeams[0]}${m.otherTeams.length > 1 ? ` +${m.otherTeams.length - 1}` : ''}` : 'Only this team'}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 font-semibold text-accent-cyan">View profile <ChevronRight className="h-3.5 w-3.5" aria-hidden /></span>
      </div>
    </Link>
  );
}

export function MemberGrid({ members, leadId, meId }: { members: TeamMember[]; leadId: number | null; meId: number }) {
  const [search, setSearch] = useState('');
  const [skill, setSkill] = useState('all');
  const [sort, setSort] = useState('name');

  const skills = useMemo(() => [...new Set(members.flatMap((m) => m.skills))].sort((a, b) => a.localeCompare(b)), [members]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members
      .filter((m) => (skill === 'all' ? true : m.skills.includes(skill)))
      .filter((m) => (q ? `${m.name} ${m.designationTitle} ${m.skills.join(' ')}`.toLowerCase().includes(q) : true))
      .sort((a, b) => (sort === 'joined' ? b.joinedAt.localeCompare(a.joinedAt) : a.name.localeCompare(b.name)));
  }, [members, search, skill, sort]);
  const pager = usePagination(filtered, PAGE_SIZE);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search members or skills…" label="Search members" className="w-full sm:w-[300px]" />
        <FilterSelect label="Filter by skill" value={skill} onChange={setSkill} options={[{ value: 'all', label: 'All skills' }, ...skills.map((s) => ({ value: s, label: s }))]} />
        <FilterSelect label="Sort members" value={sort} onChange={setSort} options={[{ value: 'name', label: 'Name A–Z' }, { value: 'joined', label: 'Recently joined' }]} />
      </div>
      {filtered.length === 0 ? (
        <EmptyState title="No members found" message="Try a different search or clear the skill filter." />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pager.pageItems.map((m) => (
            <li key={m.id}>
              <MemberCard m={m} isLead={m.id === leadId} isMe={m.id === meId} />
            </li>
          ))}
        </ul>
      )}
      <Pagination page={pager.page} pageCount={pager.pageCount} onChange={pager.setPage} />
    </div>
  );
}
