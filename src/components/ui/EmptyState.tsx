import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({ title, message, action, icon }: { title: string; message?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line-strong bg-white/[0.02] px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-ink-secondary">{icon ?? <Inbox className="h-6 w-6" />}</div>
      <p className="font-display text-h3 text-ink">{title}</p>
      {message && <p className="max-w-sm text-body text-ink-secondary">{message}</p>}
      {action}
    </div>
  );
}
