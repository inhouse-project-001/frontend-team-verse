import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/forms/SelectField';
import { TextField } from '@/components/forms/TextField';
import { useToast } from '@/hooks/useToast';
import { departmentSchema, designationSchema, userSchema } from '../schemas/adminSchemas';
import type { DepartmentValues, DesignationValues, UserValues } from '../schemas/adminSchemas';
import { useCreateMasterDepartmentMutation, useCreateMasterDesignationMutation, useCreateMasterUserMutation, useListMasterDepartmentsQuery, useListMasterDesignationsQuery, useListMasterUsersQuery } from '../services/adminApi';
import { applyServerErrors } from './AdminDialogs';

interface DialogProps { open: boolean; onClose: () => void }
const Actions = ({ onClose, busy, label }: { onClose: () => void; busy: boolean; label: string }) => (
  <div className="flex justify-end gap-3"><Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button><Button type="submit" loading={busy}>{label}</Button></div>
);
const LEVELS = Array.from({ length: 8 }, (_, i) => ({ value: `L${i + 1}`, label: `L${i + 1}` }));

export function UserDialog({ open, onClose }: DialogProps) {
  const toast = useToast();
  const { data: depts = [] } = useListMasterDepartmentsQuery();
  const { data: desigs = [] } = useListMasterDesignationsQuery();
  const { data: users = [] } = useListMasterUsersQuery();
  const [create, { isLoading }] = useCreateMasterUserMutation();
  const [banner, setBanner] = useState<string | null>(null);
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<UserValues>({ resolver: zodResolver(userSchema), defaultValues: { role: 'member' } });
  useEffect(() => { if (open) { reset({ role: 'member' }); setBanner(null); } }, [open, reset]);
  const onSubmit = async (v: UserValues) => {
    try { await create({ ...v, managerId: v.managerId ?? null }).unwrap(); toast.success('User created', v.name); onClose(); }
    catch (e) { setBanner(applyServerErrors(e, setError)); }
  };
  return (
    <Modal open={open} onClose={onClose} label="Add user" className="max-w-[640px]">
      <h2 className="pr-10 text-h2 text-ink">Add user</h2>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
        {banner && <p role="alert" className="rounded-md border border-status-rejected/50 bg-status-rejected/10 px-3.5 py-2.5 text-small text-status-rejected sm:col-span-2">{banner}</p>}
        <TextField label="Full name" error={errors.name?.message} {...register('name')} />
        <TextField label="Employee ID" placeholder="EMP-12345" error={errors.employeeId?.message} {...register('employeeId')} />
        <TextField label="Work email" type="email" className="sm:col-span-2" error={errors.email?.message} {...register('email')} />
        <SelectField label="Department" placeholder="Choose…" options={depts.map((d) => ({ value: d.id, label: d.name }))} error={errors.departmentId?.message} {...register('departmentId')} />
        <SelectField label="Designation" placeholder="Choose…" options={desigs.map((d) => ({ value: d.id, label: `${d.title} (${d.level})` }))} error={errors.designationId?.message} {...register('designationId')} />
        <SelectField label="Reports to (optional)" placeholder="No manager" options={users.map((u) => ({ value: u.id, label: u.name }))} error={errors.managerId?.message} {...register('managerId')} />
        <SelectField label="Access role" options={[{ value: 'member', label: 'Member' }, { value: 'admin', label: 'Admin' }]} {...register('role')} />
        <div className="sm:col-span-2"><Actions onClose={onClose} busy={isLoading} label="Add user" /></div>
      </form>
    </Modal>
  );
}

export function DepartmentDialog({ open, onClose }: DialogProps) {
  const toast = useToast();
  const { data: depts = [] } = useListMasterDepartmentsQuery();
  const [create, { isLoading }] = useCreateMasterDepartmentMutation();
  const [banner, setBanner] = useState<string | null>(null);
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<DepartmentValues>({ resolver: zodResolver(departmentSchema), defaultValues: { type: 'department' } });
  useEffect(() => { if (open) { reset({ type: 'department' }); setBanner(null); } }, [open, reset]);
  const onSubmit = async (v: DepartmentValues) => {
    try { await create({ ...v, parentId: v.parentId ?? null, headId: null }).unwrap(); toast.success('Department created', v.name); onClose(); }
    catch (e) { setBanner(applyServerErrors(e, setError)); }
  };
  return (
    <Modal open={open} onClose={onClose} label="Add department">
      <h2 className="pr-10 text-h2 text-ink">Add division / department</h2>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 flex flex-col gap-4">
        {banner && <p role="alert" className="rounded-md border border-status-rejected/50 bg-status-rejected/10 px-3.5 py-2.5 text-small text-status-rejected">{banner}</p>}
        <TextField label="Name" error={errors.name?.message} {...register('name')} />
        <TextField label="Code" placeholder="e.g. PLAT" error={errors.code?.message} {...register('code')} />
        <SelectField label="Type" options={[{ value: 'division', label: 'Division' }, { value: 'department', label: 'Department' }]} error={errors.type?.message} {...register('type')} />
        <SelectField label="Parent (optional)" placeholder="None – top level" options={depts.map((d) => ({ value: d.id, label: d.name }))} {...register('parentId')} />
        <Actions onClose={onClose} busy={isLoading} label="Add department" />
      </form>
    </Modal>
  );
}

export function DesignationDialog({ open, onClose }: DialogProps) {
  const toast = useToast();
  const [create, { isLoading }] = useCreateMasterDesignationMutation();
  const [banner, setBanner] = useState<string | null>(null);
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<DesignationValues>({ resolver: zodResolver(designationSchema), defaultValues: { level: 'L4' } });
  useEffect(() => { if (open) { reset({ level: 'L4', description: '' }); setBanner(null); } }, [open, reset]);
  const onSubmit = async (v: DesignationValues) => {
    try { await create(v).unwrap(); toast.success('Designation created', v.title); onClose(); }
    catch (e) { setBanner(applyServerErrors(e, setError)); }
  };
  return (
    <Modal open={open} onClose={onClose} label="Add designation">
      <h2 className="pr-10 text-h2 text-ink">Add designation</h2>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 flex flex-col gap-4">
        {banner && <p role="alert" className="rounded-md border border-status-rejected/50 bg-status-rejected/10 px-3.5 py-2.5 text-small text-status-rejected">{banner}</p>}
        <TextField label="Title" error={errors.title?.message} {...register('title')} />
        <TextField label="Job family" error={errors.jobFamily?.message} {...register('jobFamily')} />
        <SelectField label="Level" options={LEVELS} error={errors.level?.message} {...register('level')} />
        <TextField label="Description" error={errors.description?.message} {...register('description')} />
        <Actions onClose={onClose} busy={isLoading} label="Add designation" />
      </form>
    </Modal>
  );
}
