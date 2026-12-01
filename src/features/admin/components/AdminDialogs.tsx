import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/forms/SelectField';
import { TextArea } from '@/components/forms/TextArea';
import { TextField } from '@/components/forms/TextField';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useListTeamsQuery } from '@/features/teams/services/teamsApi';
import { useToast } from '@/hooks/useToast';
import { getApiError } from '@/utils/apiError';
import { changeLeadSchema, createTeamSchema, deleteUserSchema, rejectSchema } from '../schemas/adminSchemas';
import type { ChangeLeadValues, CreateTeamValues, DeleteUserValues, RejectValues } from '../schemas/adminSchemas';
import { useChangeTeamLeadMutation, useCreateTeamMutation, useDeleteUserMutation, useListActiveUsersQuery } from '../services/adminApi';

/** Maps server field errors (422/409 `details`) onto the form. Returns the unmapped message, if any. */
export const applyServerErrors = <T extends FieldValues>(err: unknown, setError: UseFormSetError<T>): string | null => {
  const e = getApiError(err);
  if (e.details) {
    Object.entries(e.details).forEach(([k, m]) => setError(k as Path<T>, { message: m }));
    return null;
  }
  return e.message;
};

function Banner({ message }: { message: string }) {
  return (
    <p role="alert" className="flex items-start gap-2.5 rounded-md border border-status-rejected/50 bg-status-rejected/10 px-3.5 py-3 text-small text-ink">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-status-rejected" aria-hidden /> {message}
    </p>
  );
}

interface DialogProps { open: boolean; onClose: () => void }

export function CreateTeamDialog({ open, onClose }: DialogProps) {
  const toast = useToast();
  const { data: users = [] } = useListActiveUsersQuery();
  const [create, { isLoading }] = useCreateTeamMutation();
  const [banner, setBanner] = useState<string | null>(null);
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<CreateTeamValues>({ resolver: zodResolver(createTeamSchema) });
  useEffect(() => { if (open) { reset({ name: '', domain: '', description: '' }); setBanner(null); } }, [open, reset]);
  const onSubmit = async (v: CreateTeamValues) => {
    try { const t = await create(v).unwrap(); toast.success('Team created', `${t.name} · lead added as a member`); onClose(); }
    catch (e) { setBanner(applyServerErrors(e, setError)); }
  };
  return (
    <Modal open={open} onClose={onClose} label="Create team">
      <h2 className="pr-10 text-h2 text-ink">Create team</h2>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 flex flex-col gap-4">
        {banner && <Banner message={banner} />}
        <TextField label="Team name" error={errors.name?.message} {...register('name')} />
        <TextField label="Domain" placeholder="e.g. Platform" error={errors.domain?.message} {...register('domain')} />
        <TextArea label="Description" rows={3} error={errors.description?.message} {...register('description')} />
        <SelectField label="Team lead (active users)" placeholder="Choose a lead…" options={users.map((u) => ({ value: u.id, label: `${u.name} · ${u.designationTitle}` }))} error={errors.leadId?.message} {...register('leadId')} />
        <div className="flex justify-end gap-3"><Button variant="ghost" onClick={onClose} disabled={isLoading}>Cancel</Button><Button type="submit" loading={isLoading}>Create team</Button></div>
      </form>
    </Modal>
  );
}

export function ChangeLeadDialog({ open, onClose }: DialogProps) {
  const toast = useToast();
  const { data: users = [] } = useListActiveUsersQuery();
  const { data: teams = [] } = useListTeamsQuery({ status: 'active' });
  const [change, { isLoading }] = useChangeTeamLeadMutation();
  const [banner, setBanner] = useState<string | null>(null);
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<ChangeLeadValues>({ resolver: zodResolver(changeLeadSchema) });
  useEffect(() => { if (open) { reset({}); setBanner(null); } }, [open, reset]);
  const onSubmit = async (v: ChangeLeadValues) => {
    try { const t = await change(v).unwrap(); toast.success('Team lead changed', `${t.name}: ${t.lead?.name ?? ''} now leads. The previous lead lost module edit rights.`); onClose(); }
    catch (e) { setBanner(applyServerErrors(e, setError)); }
  };
  return (
    <Modal open={open} onClose={onClose} label="Change team lead">
      <h2 className="pr-10 text-h2 text-ink">Change team lead</h2>
      <p className="mt-1 text-small text-ink-secondary">The previous lead loses edit rights on this team’s modules.</p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 flex flex-col gap-4">
        {banner && <Banner message={banner} />}
        <SelectField label="Team" placeholder="Choose a team…" options={teams.map((t) => ({ value: t.id, label: `${t.name} (lead: ${t.lead?.name ?? '—'})` }))} error={errors.teamId?.message} {...register('teamId')} />
        <SelectField label="New lead" placeholder="Choose the new lead…" options={users.map((u) => ({ value: u.id, label: `${u.name} · ${u.designationTitle}` }))} error={errors.leadId?.message} {...register('leadId')} />
        <div className="flex justify-end gap-3"><Button variant="ghost" onClick={onClose} disabled={isLoading}>Cancel</Button><Button type="submit" loading={isLoading}>Change lead</Button></div>
      </form>
    </Modal>
  );
}

export function DeleteUserDialog({ open, onClose }: DialogProps) {
  const toast = useToast();
  const { user: me } = useAuth();
  const { data: users = [] } = useListActiveUsersQuery();
  const [del, { isLoading }] = useDeleteUserMutation();
  const [blocked, setBlocked] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<DeleteUserValues>({ resolver: zodResolver(deleteUserSchema) });
  useEffect(() => { if (open) { reset({}); setBlocked(null); } }, [open, reset]);
  const onSubmit = async (v: DeleteUserValues) => {
    setBlocked(null);
    try { await del(v.userId).unwrap(); toast.success('User deleted', 'Their memberships were removed and pending requests cancelled.'); onClose(); }
    catch (e) { setBlocked(getApiError(e).message); }
  };
  return (
    <Modal open={open} onClose={onClose} label="Delete user">
      <h2 className="pr-10 text-h2 text-ink">Delete user (soft)</h2>
      <p className="mt-1 text-small text-ink-secondary">Blocked while the user leads a team, heads a department or has active direct reports.</p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 flex flex-col gap-4">
        {blocked && <Banner message={blocked} />}
        <SelectField label="User" placeholder="Choose a user…" options={users.filter((u) => u.id !== me?.id).map((u) => ({ value: u.id, label: `${u.name} · ${u.designationTitle}` }))} error={errors.userId?.message} {...register('userId')} />
        <div className="flex justify-end gap-3"><Button variant="ghost" onClick={onClose} disabled={isLoading}>Cancel</Button><Button type="submit" variant="danger" loading={isLoading}>Delete user</Button></div>
      </form>
    </Modal>
  );
}

export function RejectDialog({ open, onClose, onConfirm, who, loading }: DialogProps & { who: string; loading: boolean; onConfirm: (reason: string) => void }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<RejectValues>({ resolver: zodResolver(rejectSchema), defaultValues: { reason: '' } });
  useEffect(() => { if (open) reset({ reason: '' }); }, [open, reset]);
  return (
    <Modal open={open} onClose={onClose} label="Reject join request" className="max-w-[480px]">
      <h2 className="pr-10 text-h2 text-ink">Reject request</h2>
      <p className="mt-1 text-small text-ink-secondary">{who} will see your reason on their dashboard.</p>
      <form onSubmit={handleSubmit((v) => onConfirm(v.reason))} noValidate className="mt-5 flex flex-col gap-4">
        <TextArea label="Reason" rows={3} placeholder="e.g. The team is at capacity this quarter." error={errors.reason?.message} {...register('reason')} />
        <div className="flex justify-end gap-3"><Button variant="ghost" onClick={onClose} disabled={loading}>Back</Button><Button type="submit" variant="danger" loading={loading}>Reject request</Button></div>
      </form>
    </Modal>
  );
}
