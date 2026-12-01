import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { FilterSelect } from '@/components/forms/FilterSelect';
import { ROUTES } from '@/constants/routes';
import type { DepartmentNodeDto } from '@/types/api';
import { useGetDepartmentNodesQuery } from '../services/hierarchyApi';
import { ancestorIds, buildTree, flattenTree, layoutTree } from '../utils/tree';
import { DepartmentNodeCard } from './DepartmentNodeCard';
import { HierarchyToolbar } from './HierarchyToolbar';
import { TreeCanvas } from './TreeCanvas';

const NODE = { nodeWidth: 216, nodeHeight: 122, gapX: 12, levelGap: 68, padding: 16 };

export function DepartmentsView() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useGetDepartmentNodesQuery();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [activeOnly, setActiveOnly] = useState(false);
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());

  const items = useMemo(() => (data ?? []).filter((d) => !activeOnly || d.status === 'active'), [data, activeOnly]);
  const roots = useMemo(() => buildTree<DepartmentNodeDto>(items, (d) => d.id, (d) => d.parentId), [items]);
  const flat = useMemo(() => flattenTree(roots), [roots]);

  const q = search.trim().toLowerCase();
  const filtering = !!q || type !== 'all';
  const matchIds = useMemo(() => {
    if (!filtering) return null;
    const ids = new Set<number>();
    flat.forEach(({ data: d, id }) => {
      const text = `${d.name} ${d.code} ${d.head?.name ?? ''}`.toLowerCase();
      if ((!q || text.includes(q)) && (type === 'all' || d.type === type)) ids.add(id);
    });
    return ids;
  }, [filtering, flat, q, type]);

  const effective = useMemo(() => {
    if (!matchIds || matchIds.size === 0) return collapsed;
    const next = new Set(collapsed);
    matchIds.forEach((id) => ancestorIds(roots, id).forEach((a) => next.delete(a)));
    return next;
  }, [collapsed, matchIds, roots]);
  const layout = useMemo(() => layoutTree(roots, effective, NODE), [roots, effective]);

  const toggle = (id: number) => {
    const next = new Set(effective);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCollapsed(next);
  };

  if (isLoading) return <Skeleton className="h-[460px] w-full rounded-xl" />;
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} title="Couldn’t load departments" />;

  return (
    <div className="space-y-5">
      <HierarchyToolbar
        search={search}
        onSearch={setSearch}
        placeholder="Search department, code or head…"
        activeOnly={activeOnly}
        onToggleActive={() => setActiveOnly((v) => !v)}
        onExpandAll={() => setCollapsed(new Set())}
        onCollapseAll={() => setCollapsed(new Set(flat.filter((n) => n.children.length > 0 && !roots.includes(n)).map((n) => n.id)))}
        filters={<FilterSelect label="Filter by type" value={type} onChange={setType} options={[{ value: 'all', label: 'All types' }, { value: 'division', label: 'Divisions' }, { value: 'department', label: 'Departments' }]} />}
      />
      <section aria-label="Departments" className="overflow-hidden rounded-xl border border-line bg-surface shadow-card">
        <div className="flex flex-wrap items-center gap-5 px-6 pt-4 text-small text-ink-secondary">
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-accent-purple" /> Division</span>
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-accent-cyan" /> Department</span>
          {filtering && <span className="font-semibold text-accent-cyan" role="status">{matchIds?.size ?? 0} match{matchIds?.size === 1 ? '' : 'es'}</span>}
        </div>
        {items.length === 0 ? (
          <div className="p-6"><EmptyState title="No departments" /></div>
        ) : matchIds && matchIds.size === 0 ? (
          <div className="p-6"><EmptyState title="No matches" message="Try a different search or clear the filters." /></div>
        ) : (
          <div className="py-4">
            <TreeCanvas
              layout={layout}
              {...NODE}
              label="Department hierarchy"
              onExpand={toggle}
              placeholderLabel={(p) => `${p.hiddenCount} sub-departments hidden`}
              renderNode={(n) => (
                <DepartmentNodeCard dept={n.data} dimmed={!!matchIds && !matchIds.has(n.id)} childCount={n.childCount} collapsed={n.collapsed} onToggle={() => toggle(n.id)} onOpenHead={() => n.data.head && navigate(ROUTES.profileOf(n.data.head.id))} />
              )}
            />
          </div>
        )}
        <p className="flex items-center gap-3 border-t border-accent-purple/20 bg-accent-purple/[0.06] px-6 py-4 text-small text-ink-secondary">
          <Building2 className="h-[18px] w-[18px] shrink-0 text-[#B393FF]" aria-hidden />
          Departments nest through a parent link and every one has a head. Not every division has sub-departments.
        </p>
      </section>
    </div>
  );
}
