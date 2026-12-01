import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { FilterSelect } from '@/components/forms/FilterSelect';
import { SearchInput } from '@/components/forms/SearchInput';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import type { TeamSummary } from '@/types/api';
import { JoinRequestModal } from '../components/JoinRequestModal';
import { TeamCard } from '../components/TeamCard';
import { useListTeamsQuery } from '../services/teamsApi';

/** Browse teams (the "Browse teams and open team page" step of the user flow). */
export default function TeamsIndexPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('active');
  const [domain, setDomain] = useState('all');
  const [mine, setMine] = useState('all');
  const [joinTarget, setJoinTarget] = useState<TeamSummary | null>(null);
  const debounced = useDebouncedValue(search, 250);
  const { data: all } = useListTeamsQuery();
  const { data, isLoading, isFetching, isError, error, refetch } = useListTeamsQuery({ search: debounced || undefined, status, domain });

  const domains = useMemo(() => [...new Set((all ?? []).map((t) => t.domain))].sort(), [all]);
  const teams = useMemo(() => (data ?? []).filter((t) => (mine === 'mine' ? t.viewerState === 'member' || t.viewerState === 'lead' : mine === 'open' ? t.viewerState === 'none' && t.status === 'active' : true)), [data, mine]);

  return (
    <div className="space-y-6">
      <PageHeader title="Teams" subtitle="Browse every team, see who leads it and ask to join. An admin reviews each request." />
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search teams…" label="Search teams" className="w-full sm:w-[340px]" />
        <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={[{ value: 'active', label: 'Active teams' }, { value: 'archived', label: 'Archived' }, { value: 'all', label: 'All statuses' }]} />
        <FilterSelect label="Filter by domain" value={domain} onChange={setDomain} options={[{ value: 'all', label: 'All domains' }, ...domains.map((d) => ({ value: d, label: d }))]} />
        <FilterSelect label="Filter by membership" value={mine} onChange={setMine} options={[{ value: 'all', label: 'All teams' }, { value: 'mine', label: 'My teams' }, { value: 'open', label: 'Open to join' }]} />
        {isFetching && !isLoading && <span className="text-small text-ink-muted" role="status">Updating…</span>}
      </div>
      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} title="Couldn’t load teams" />
      ) : teams.length === 0 ? (
        <EmptyState title="No teams found" message="Try a different search or clear the filters." />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {teams.map((t) => (
            <li key={t.id}><TeamCard team={t} onRequestJoin={setJoinTarget} /></li>
          ))}
        </ul>
      )}
      <JoinRequestModal team={joinTarget} open={!!joinTarget} onClose={() => setJoinTarget(null)} />
    </div>
  );
}
