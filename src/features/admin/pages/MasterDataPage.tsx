import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { DataTable } from '@/components/data-display/DataTable';
import type { Column } from '@/components/data-display/DataTable';
import { SearchInput } from '@/components/forms/SearchInput';
import { Avatar } from '@/components/ui/Avatar';
import { Chip, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs } from '@/components/ui/Tabs';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { getApiError } from '@/utils/apiError';
import type { MasterDepartmentRow, MasterDesignationRow, MasterUserRow } from '@/types/api';
import { DepartmentDialog, DesignationDialog, UserDialog } from '../components/MasterDialogs';
import { useDeleteMasterDesignationMutation, useListMasterDepartmentsQuery, useListMasterDesignationsQuery, useListMasterUsersQuery, useUpdateMasterDepartmentMutation, useUpdateMasterUserMutation } from '../services/adminApi';

type Tab = 'users' | 'departments' | 'designations';
const inlineSelect = 'h-9 max-w-[200px] rounded-md border border-line bg-surface-2 px-2 text-small text-ink outline-none focus:border-accent-cyan';

function UsersTab() {
  const toast = useToast();
  const { user: me } = useAuth();
  const { data = [], isLoading, isError, error, refetch } = useListMasterUsersQuery();
  const [update, { isLoading: saving }] = useUpdateMasterUserMutation();
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const rows = data.filter((u) => `${u.name} ${u.email} ${u.employeeId} ${u.departmentName}`.toLowerCase().includes(search.trim().toLowerCase()));
  const act = async (args: Parameters<typeof update>[0], ok: string) => {
    try { await update(args).unwrap(); toast.success(ok); } catch (e) { toast.error('Change not saved', getApiError(e).message); }
  };
  const cols: Column<MasterUserRow>[] = [
    { header: 'Name', cell: (u) => (<span className="flex items-center gap-3"><Avatar name={u.name} src={u.avatarUrl} seed={u.id} size="sm" /><span><span className="block font-semibold text-ink">{u.name}</span><span className="block text-small text-ink-muted">{u.email}</span></span></span>) },
    { header: 'Employee ID', cell: (u) => u.employeeId },
    { header: 'Department', cell: (u) => u.departmentName },
    { header: 'Designation', cell: (u) => `${u.designationTitle} · ${u.level}` },
    { header: 'Reports to', cell: (u) => (
      <select aria-label={`Manager of ${u.name}`} className={inlineSelect} value={u.managerId ?? ''} disabled={saving} onChange={(e) => void act({ id: u.id, managerId: e.target.value ? Number(e.target.value) : null }, 'Manager updated')}>
        <option value="">No manager</option>
        {data.filter((m) => m.id !== u.id).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
      </select>) },
    { header: 'Role', cell: (u) => <Chip tone={u.role === 'admin' ? 'magenta' : 'purple'}>{u.role === 'admin' ? 'Admin' : 'Member'}</Chip> },
    { header: 'Status', cell: (u) => <StatusBadge status={u.status} /> },
    { header: 'Actions', cell: (u) => (
      <Button variant={u.status === 'active' ? 'ghost' : 'secondary'} size="sm" disabled={saving || (u.id === me?.id && u.status === 'active')} onClick={() => void act({ id: u.id, status: u.status === 'active' ? 'inactive' : 'active' }, u.status === 'active' ? 'User deactivated' : 'User activated')}>
        {u.status === 'active' ? 'Deactivate' : 'Activate'}
      </Button>) },
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><SearchInput value={search} onChange={setSearch} placeholder="Search users…" label="Search users" className="w-full sm:w-[340px]" /><Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAdding(true)}>Add user</Button></div>
      {isLoading ? <Skeleton className="h-64 rounded-lg" /> : isError ? <ErrorState error={error} onRetry={() => void refetch()} /> : rows.length === 0 ? <EmptyState title="No users found" /> : <DataTable caption="Users" columns={cols} rows={rows} rowKey={(r) => r.id} />}
      <UserDialog open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}

function DepartmentsTab() {
  const toast = useToast();
  const { data = [], isLoading, isError, error, refetch } = useListMasterDepartmentsQuery();
  const [update, { isLoading: saving }] = useUpdateMasterDepartmentMutation();
  const [adding, setAdding] = useState(false);
  const act = async (args: Parameters<typeof update>[0], ok: string) => {
    try { await update(args).unwrap(); toast.success(ok); } catch (e) { toast.error('Change not saved', getApiError(e).message); }
  };
  const cols: Column<MasterDepartmentRow>[] = [
    { header: 'Code', cell: (d) => d.code },
    { header: 'Name', cell: (d) => <span className="font-semibold text-ink">{d.name}</span> },
    { header: 'Type', cell: (d) => <Chip tone={d.type === 'division' ? 'purple' : 'cyan'}>{d.type === 'division' ? 'Division' : 'Department'}</Chip> },
    { header: 'Parent', cell: (d) => (
      <select aria-label={`Parent of ${d.name}`} className={inlineSelect} value={d.parentId ?? ''} disabled={saving} onChange={(e) => void act({ id: d.id, parentId: e.target.value ? Number(e.target.value) : null }, 'Parent updated')}>
        <option value="">None – top level</option>
        {data.filter((p) => p.id !== d.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>) },
    { header: 'Head', cell: (d) => d.headName ?? '—' },
    { header: 'Status', cell: (d) => <StatusBadge status={d.status} /> },
    { header: 'Actions', cell: (d) => (<Button variant="ghost" size="sm" disabled={saving} onClick={() => void act({ id: d.id, status: d.status === 'active' ? 'inactive' : 'active' }, d.status === 'active' ? 'Department deactivated' : 'Department activated')}>{d.status === 'active' ? 'Deactivate' : 'Activate'}</Button>) },
  ];
  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAdding(true)}>Add department</Button></div>
      {isLoading ? <Skeleton className="h-64 rounded-lg" /> : isError ? <ErrorState error={error} onRetry={() => void refetch()} /> : data.length === 0 ? <EmptyState title="No departments yet" /> : <DataTable caption="Departments" columns={cols} rows={data} rowKey={(r) => r.id} />}
      <DepartmentDialog open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}

function DesignationsTab() {
  const toast = useToast();
  const { data = [], isLoading, isError, error, refetch } = useListMasterDesignationsQuery();
  const [remove, { isLoading: removing }] = useDeleteMasterDesignationMutation();
  const [adding, setAdding] = useState(false);
  const [toRemove, setToRemove] = useState<MasterDesignationRow | null>(null);
  const cols: Column<MasterDesignationRow>[] = [
    { header: 'Title', cell: (d) => <span className="font-semibold text-ink">{d.title}</span> },
    { header: 'Job family', cell: (d) => d.jobFamily },
    { header: 'Level', cell: (d) => <Chip tone="blue">{d.level}</Chip> },
    { header: 'Description', cell: (d) => <span className="text-ink-secondary">{d.description}</span> },
    { header: 'Actions', cell: (d) => <Button variant="danger" size="sm" onClick={() => setToRemove(d)}>Remove</Button> },
  ];
  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAdding(true)}>Add designation</Button></div>
      {isLoading ? <Skeleton className="h-64 rounded-lg" /> : isError ? <ErrorState error={error} onRetry={() => void refetch()} /> : data.length === 0 ? <EmptyState title="No designations yet" /> : <DataTable caption="Designations" columns={cols} rows={data} rowKey={(r) => r.id} />}
      <DesignationDialog open={adding} onClose={() => setAdding(false)} />
      <ConfirmDialog open={!!toRemove} danger loading={removing} title="Remove designation?" message={<>“{toRemove?.title}” will be removed. This is blocked while people still hold it.</>} confirmLabel="Remove" onCancel={() => setToRemove(null)}
        onConfirm={() => { if (!toRemove) return; void remove(toRemove.id).unwrap().then(() => toast.success('Designation removed')).catch((e) => toast.error('Could not remove', getApiError(e).message)).finally(() => setToRemove(null)); }} />
    </div>
  );
}

export default function MasterDataPage() {
  const [tab, setTab] = useState<Tab>('users');
  return (
    <div className="space-y-6">
      <PageHeader title="Master data" subtitle="Create, update or deactivate users, departments and designations. Changes that would create a loop in the manager or parent chain are rejected." />
      <Tabs<Tab> label="Master data" value={tab} onChange={setTab} items={[{ value: 'users', label: 'Users' }, { value: 'departments', label: 'Departments' }, { value: 'designations', label: 'Designations' }]} />
      {tab === 'users' && <UsersTab />}
      {tab === 'departments' && <DepartmentsTab />}
      {tab === 'designations' && <DesignationsTab />}
    </div>
  );
}
