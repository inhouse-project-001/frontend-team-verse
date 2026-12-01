import { useEffect } from 'react';
import { AlertCircle, Bell, Check, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { dismissToast } from '@/features/ui/uiSlice';
import type { Toast, ToastKind } from '@/features/ui/uiSlice';
import { cn } from '@/utils/cn';

const KIND: Record<ToastKind, { border: string; tint: string; text: string; icon: typeof Check }> = {
  success: { border: 'border-accent-green/55', tint: 'bg-accent-green/15', text: 'text-accent-green', icon: Check },
  error: { border: 'border-status-rejected/55', tint: 'bg-status-rejected/15', text: 'text-status-rejected', icon: AlertCircle },
  info: { border: 'border-accent-cyan/55', tint: 'bg-accent-cyan/15', text: 'text-accent-cyan', icon: Bell },
};

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const id = setTimeout(() => dispatch(dismissToast(toast.id)), 5000);
    return () => clearTimeout(id);
  }, [dispatch, toast.id]);
  const k = KIND[toast.kind];
  const Icon = k.icon;
  return (
    <div role={toast.kind === 'error' ? 'alert' : 'status'} className={cn('pointer-events-auto flex w-full animate-pop-in items-center gap-3 rounded-lg border bg-surface-2 p-3.5 shadow-card sm:w-[380px]', k.border)}>
      <span className={cn('flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full', k.tint, k.text)}>
        <Icon className="h-[18px] w-[18px]" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-body font-semibold text-ink">{toast.title}</p>
        {toast.message && <p className="text-small text-ink-secondary">{toast.message}</p>}
      </div>
      <button type="button" aria-label="Dismiss notification" onClick={() => dispatch(dismissToast(toast.id))} className="text-ink-muted hover:text-ink">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastHost() {
  const toasts = useAppSelector((s) => s.ui.toasts);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-end gap-3 sm:inset-x-auto sm:right-6">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}
