import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/forms/SelectField';
import { TextArea } from '@/components/forms/TextArea';
import { TextField } from '@/components/forms/TextField';
import { useToast } from '@/hooks/useToast';
import type { ModuleView } from '@/types/api';
import { getApiError } from '@/utils/apiError';
import { moduleSchema } from '../schemas/teamSchemas';
import type { ModuleFormValues } from '../schemas/teamSchemas';
import { useAddModuleMutation, useRemoveModuleMutation, useReorderModulesMutation, useUpdateModuleMutation } from '../services/teamsApi';
import { MODULE_META } from './teamVisuals';

const TYPE_OPTIONS = Object.entries(MODULE_META).map(([value, m]) => ({ value, label: m.label }));

function ModuleForm({ initial, onCancel, onSubmit, busy }: { initial?: ModuleView; onCancel: () => void; onSubmit: (v: ModuleFormValues) => Promise<void>; busy: boolean }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ModuleFormValues>({
    resolver: zodResolver(moduleSchema),
    defaultValues: { title: initial?.title ?? '', description: initial?.description ?? '', type: initial?.type ?? 'article', url: initial?.url ?? 'https://' },
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 flex flex-col gap-4">
      <TextField label="Title" error={errors.title?.message} {...register('title')} />
      <TextArea label="Description" rows={3} error={errors.description?.message} {...register('description')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Type" options={TYPE_OPTIONS} error={errors.type?.message} {...register('type')} />
        <TextField label="Link (URL)" type="url" error={errors.url?.message} {...register('url')} />
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onCancel} disabled={busy}>Back</Button>
        <Button type="submit" loading={busy}>{initial ? 'Save module' : 'Add module'}</Button>
      </div>
    </form>
  );
}

/** Lead / admin tool: add, edit, reorder and remove a team's learning modules. */
export function ModuleManagerModal({ teamId, modules, open, onClose }: { teamId: number; modules: ModuleView[]; open: boolean; onClose: () => void }) {
  const toast = useToast();
  const [view, setView] = useState<{ mode: 'list' } | { mode: 'form'; editing?: ModuleView }>({ mode: 'list' });
  const [toRemove, setToRemove] = useState<ModuleView | null>(null);
  const [add, { isLoading: adding }] = useAddModuleMutation();
  const [update, { isLoading: updating }] = useUpdateModuleMutation();
  const [remove, { isLoading: removing }] = useRemoveModuleMutation();
  const [reorder, { isLoading: reordering }] = useReorderModulesMutation();

  useEffect(() => {
    if (open) setView({ mode: 'list' });
  }, [open]);

  const run = async (action: () => Promise<unknown>, ok: string) => {
    try {
      await action();
      toast.success(ok);
      return true;
    } catch (e) {
      toast.error('Something went wrong', getApiError(e).message);
      return false;
    }
  };

  const move = (index: number, delta: -1 | 1) => {
    const ids = modules.map((m) => m.id);
    const target = index + delta;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    void run(() => reorder({ teamId, moduleIds: ids }).unwrap(), 'Order updated');
  };

  const submit = async (v: ModuleFormValues) => {
    const editing = view.mode === 'form' ? view.editing : undefined;
    const ok = await run(() => (editing ? update({ teamId, moduleId: editing.id, body: v }).unwrap() : add({ teamId, body: v }).unwrap()), editing ? 'Module saved' : 'Module added');
    if (ok) setView({ mode: 'list' });
  };

  const iconBtn = 'flex h-9 w-9 items-center justify-center rounded-md border border-line text-ink-secondary transition hover:border-accent-cyan hover:text-ink disabled:opacity-40';

  return (
    <Modal open={open} onClose={onClose} label="Manage learning modules" className="max-w-[680px]">
      <h2 className="pr-10 text-h2 text-ink">{view.mode === 'form' ? (view.editing ? 'Edit module' : 'Add module') : 'Manage learning modules'}</h2>
      {view.mode === 'list' ? (
        <>
          <p className="mt-1 text-small text-ink-secondary">Only the team lead and admins can change this list. Order here is the order on the team page.</p>
          <div className="mt-5">
            {modules.length === 0 ? (
              <EmptyState title="No modules yet" message="Add the first video, article, doc or course." />
            ) : (
              <ol className="space-y-2.5">
                {modules.map((m, i) => (
                  <li key={m.id} className="flex items-center gap-3 rounded-lg border border-line bg-surface-2 p-3">
                    <span className="w-6 text-center text-small font-semibold text-ink-muted">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body font-semibold text-ink">{m.title}</p>
                      <p className="text-small text-ink-muted">{MODULE_META[m.type].label}</p>
                    </div>
                    <button type="button" className={iconBtn} aria-label={`Move ${m.title} up`} disabled={i === 0 || reordering} onClick={() => move(i, -1)}><ArrowUp className="h-4 w-4" /></button>
                    <button type="button" className={iconBtn} aria-label={`Move ${m.title} down`} disabled={i === modules.length - 1 || reordering} onClick={() => move(i, 1)}><ArrowDown className="h-4 w-4" /></button>
                    <button type="button" className={iconBtn} aria-label={`Edit ${m.title}`} onClick={() => setView({ mode: 'form', editing: m })}><Pencil className="h-4 w-4" /></button>
                    <button type="button" className={iconBtn} aria-label={`Remove ${m.title}`} onClick={() => setToRemove(m)}><Trash2 className="h-4 w-4 text-status-rejected" /></button>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <div className="mt-6 flex justify-between gap-3">
            <Button variant="secondary" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setView({ mode: 'form' })}>Add module</Button>
            <Button onClick={onClose}>Done</Button>
          </div>
        </>
      ) : (
        <ModuleForm initial={view.editing} onCancel={() => setView({ mode: 'list' })} onSubmit={submit} busy={adding || updating} />
      )}
      <ConfirmDialog
        open={!!toRemove}
        danger
        loading={removing}
        title="Remove this module?"
        message={<>“{toRemove?.title}” will disappear from the team page. This can be restored by an admin.</>}
        confirmLabel="Remove"
        onCancel={() => setToRemove(null)}
        onConfirm={() => {
          if (!toRemove) return;
          void run(() => remove({ teamId, moduleId: toRemove.id }).unwrap(), 'Module removed').then(() => setToRemove(null));
        }}
      />
    </Modal>
  );
}
