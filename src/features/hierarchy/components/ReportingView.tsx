import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MousePointer2 } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { FilterSelect } from '@/components/forms/FilterSelect';
import { ROUTES } from '@/constants/routes';
import type { PersonSummary } from '@/types/api';
import { useGetReportingPeopleQuery } from '../services/hierarchyApi';
import { ancestorIds, buildTree, flattenTree, layoutTree } from '../utils/tree';
import type { TreeNode } from '../utils/tree';
import { HierarchyToolbar } from './HierarchyToolbar';
import { PersonNodeCard } from './PersonNodeCard';
import { SelectedEmployeeStrip } from './SelectedEmployeeStrip';
import { TreeCanvas } from './TreeCanvas';

const NODE = { nodeWidth: 192, nodeHeight: 64, gapX: 12, levelGap: 72, padding: 16 };
const BIG_BRANCH = 6;

const defaultCollapsedIds = (roots: TreeNode<PersonSummary>[], keepOpen: number[]): Set<number> => {
  const out = new Set<number>();
  const walk = (n: TreeNode<PersonSummary>, depth: number) => {
    if (depth >= 1 && n.children.length >= BIG_BRANCH && !keepOpen.includes(n.id)) out.add(n.id);
    n.children.forEach((c) => walk(c, depth + 1));
  };
  roots.forEach((r) => walk(r, 0));
  return out;
};

export function ReportingView({ meId, focusId, focusSearch }: { meId: number; focusId: number | null; focusSearch: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef<HTMLInputElement>(null);
  const { data, isLoading, isError, error, refetch } = useGetReportingPeopleQuery();
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('all');
  const [level, setLevel] = useState('all');
  const [activeOnly, setActiveOnly] = useState(false);
  const [collapsed, setCollapsed] = useState<Set<number> | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    if (focusSearch) searchRef.current?.focus();
  }, [focusSearch, location.key]);

  const people = useMemo(() => (data ?? []).filter((p) => !activeOnly || p.status === 'active'), [data, activeOnly]);
  const roots = useMemo(() => buildTree(people, (p) => p.id, (p) => p.managerId), [people]);
  const flat = useMemo(() => flattenTree(roots), [roots]);
  const byId = useMemo(() => new Map((data ?? []).map((p) => [p.id, p])), [data]);

  const departments = useMemo(() => {
    const m = new Map<number, string>();
    (data ?? []).forEach((p) => m.set(p.departmentId, p.departmentName));
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [data]);
  const levels = useMemo(() => [...new Set((data ?? []).map((p) => p.level).filter(Boolean))].sort(), [data]);

  const q = search.trim().toLowerCase();
  const filtering = !!q || dept !== 'all' || level !== 'all';
  const matchIds = useMemo(() => {
    if (!filtering) return null;
    const ids = new Set<number>();
    flat.forEach(({ data: p, id }) => {
      const text = [p.name, p.email, p.employeeId, p.designationTitle, p.departmentName, p.skills.join(' ')].join(' ').toLowerCase();
      if ((!q || text.includes(q)) && (dept === 'all' || p.departmentId === Number(dept)) && (level === 'all' || p.level === level)) ids.add(id);
    });
    return ids;
  }, [filtering, flat, q, dept, level]);

  const focusAncestors = useMemo(() => (focusId ? ancestorIds(roots, focusId) : []), [roots, focusId]);
  const baseCollapsed = useMemo(() => collapsed ?? defaultCollapsedIds(roots, focusAncestors), [collapsed, roots, focusAncestors]);
  const effectiveCollapsed = useMemo(() => {
    if (!matchIds || matchIds.size === 0) return baseCollapsed;
    const next = new Set(baseCollapsed);
    matchIds.forEach((id) => ancestorIds(roots, id).forEach((a) => next.delete(a))); // reveal matches
    return next;
  }, [baseCollapsed, matchIds, roots]);

  const layout = useMemo(() => layoutTree(roots, effectiveCollapsed, NODE), [roots, effectiveCollapsed]);

  const toggle = (id: number) => {
    const next = new Set(effectiveCollapsed);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCollapsed(next);
  };

  if (isLoading) return <Skeleton className="h-[560px] w-full rounded-xl" />;
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} title="Couldn’t load the hierarchy" />;

  const selected = byId.get(selectedId ?? focusId ?? meId) ?? flat[0]?.data;
  const hasMatches = !matchIds || matchIds.size > 0;

  return (
    <div className="space-y-5">
      <HierarchyToolbar
        search={search}
        onSearch={setSearch}
        searchRef={searchRef}
        placeholder="Search name, title, skill, email…"
        activeOnly={activeOnly}
        onToggleActive={() => setActiveOnly((v) => !v)}
        onExpandAll={() => setCollapsed(new Set())}
        onCollapseAll={() => setCollapsed(new Set(flat.filter((n) => n.children.length > 0 && !roots.includes(n)).map((n) => n.id)))}
        filters={
          <>
            <FilterSelect label="Filter by department" value={dept} onChange={setDept} options={[{ value: 'all', label: 'All departments' }, ...departments.map(([id, name]) => ({ value: id, label: name }))]} />
            <FilterSelect label="Filter by level" value={level} onChange={setLevel} options={[{ value: 'all', label: 'All levels' }, ...levels.map((l) => ({ value: l, label: l }))]} />
          </>
        }
      />

      <section aria-label="Reporting line" className="overflow-hidden rounded-xl border border-line bg-surface shadow-card">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-6 pt-4 text-small text-ink-secondary">
          <span>{people.length} people</span>
          {filtering && <span className="font-semibold text-accent-cyan" role="status">{matchIds?.size ?? 0} match{matchIds?.size === 1 ? '' : 'es'}</span>}
          <span className="ml-auto flex items-center gap-1.5 text-ink-muted"><MousePointer2 className="h-3.5 w-3.5" aria-hidden /> Click a card to select · double-click to open the profile · use the pill to expand or collapse</span>
        </div>
        {people.length === 0 ? (
          <div className="p-6"><EmptyState title="No people to show" message="Nobody matches the current view." /></div>
        ) : !hasMatches ? (
          <div className="p-6"><EmptyState title="No matches" message="Try a different search or clear the filters." /></div>
        ) : (
          <div className="py-4">
            <TreeCanvas
              layout={layout}
              {...NODE}
              label="Organization reporting tree"
              onExpand={toggle}
              placeholderLabel={(p) => `${p.hiddenCount} reports hidden`}
              renderNode={(n) => (
                <PersonNodeCard
                  person={n.data}
                  selected={selected?.id === n.id}
                  dimmed={!!matchIds && !matchIds.has(n.id)}
                  isMe={n.id === meId}
                  childCount={n.childCount}
                  collapsed={n.collapsed}
                  onSelect={() => setSelectedId(n.id)}
                  onOpen={() => navigate(n.id === meId ? ROUTES.profile : ROUTES.profileOf(n.id))}
                  onToggle={() => toggle(n.id)}
                />
              )}
            />
          </div>
        )}
        {selected && (
          <SelectedEmployeeStrip
            person={selected}
            isMe={selected.id === meId}
            managerName={selected.managerId ? (byId.get(selected.managerId)?.name ?? null) : null}
            onOpenProfile={() => navigate(selected.id === meId ? ROUTES.profile : ROUTES.profileOf(selected.id))}
            onFilterDepartment={() => setDept(String(selected.departmentId))}
          />
        )}
      </section>
    </div>
  );
}
